import { useEffect, useMemo, useState } from "react";
import { database } from "./firebase";
import {
  ref,
  push,
  onValue,
  update
} from "firebase/database";

// =====================================================
// 農家向け 余剰資材 売買・譲渡マッチングアプリ
// Webだけで試せる一体型プロトタイプ
// - 探す / 出品 / 取引中 / マイページ
// - 写真スライド
// - 地図・距離・輸送コスト目安
// - 購入・譲受け申請
// - チャット風メモ
// - 評価投稿
// =====================================================


const categories = ["畜産", "酪農", "畑作", "米・穀物"];
const materialTypes = ["肥料", "飼料", "機械", "農薬", "資材", "その他"];
const hokkaidoAreas = ["道央", "道南", "道北", "道東", "オホーツク", "十勝", "釧路・根室"];


const sampleItems = [
  {
    id: 1,
    name: "未使用 肥料 20kg袋",
    category: "畑作",
    type: "肥料",
    quantity: "12袋",
    condition: "新品",
    delivery: "引取",
    priceType: "販売",
    price: "18000",
    ja: "JAさっぽろ",
    area: "道央",
    address: "北海道札幌市付近",
    lat: "43.0642",
    lng: "141.3469",
    sellerName: "北海道グリーンファーム",
    sellerRating: 4.7,
    status: "出品中",
    description: "春作業で余った未使用肥料です。保管状態は良好です。",
    images: [
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: 2,
    name: "中古 コンテナボックス",
    category: "米・穀物",
    type: "資材",
    quantity: "30個",
    condition: "中古",
    delivery: "配送",
    priceType: "譲渡",
    price: "0",
    ja: "JAあさひかわ",
    area: "道北",
    address: "北海道旭川市付近",
    lat: "43.7706",
    lng: "142.3649",
    sellerName: "旭川ライス法人",
    sellerRating: 4.4,
    status: "出品中",
    description: "使用感はありますが、保管・運搬には問題ありません。引取歓迎です。",
    images: [
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?auto=format&fit=crop&w=900&q=80",
    ],
  },
];


const Card = ({ children }) => (
  <div style={{ border: "1px solid #ddd", borderRadius: 16, background: "#fff", marginBottom: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
    {children}
  </div>
);


const CardContent = ({ children }) => <div style={{ padding: 16 }}>{children}</div>;


const Button = ({ children, variant = "primary", disabled, fullWidth, ...props }) => (
  <button
    disabled={disabled}
    style={{
      width: fullWidth ? "100%" : "auto",
      padding: "14px 18px",
      fontSize: 18,
      fontWeight: "bold",
      borderRadius: 12,
      border: variant === "outline" ? "1px solid #999" : "none",
      background: disabled ? "#ccc" : variant === "outline" ? "#fff" : variant === "danger" ? "#b91c1c" : "#15803d",
      color: variant === "outline" ? "#111" : "#fff",
      cursor: disabled ? "not-allowed" : "pointer",
      margin: 4,
    }}
    {...props}
  >
    {children}
  </button>
);


const Input = (props) => (
  <input
    style={{
      width: "100%",
      padding: 14,
      fontSize: 18,
      borderRadius: 12,
      border: "1px solid #ccc",
      boxSizing: "border-box",
      marginBottom: 10,
    }}
    {...props}
  />
);

const Select = ({ children, ...props }) => (
  <select
    style={{
      width: "100%",
      padding: 14,
      fontSize: 18,
      borderRadius: 12,
      border: "1px solid #ccc",
      boxSizing: "border-box",
      marginBottom: 10,
      background: "#fff",
    }}
    {...props}
  >
    {children}
  </select>
);
const TextArea = (props) => (
  <textarea
    style={{
      width: "100%",
      minHeight: 100,
      padding: 14,
      fontSize: 18,
      borderRadius: 12,
      border: "1px solid #ccc",
      boxSizing: "border-box",
      marginBottom: 10,
    }}
    {...props}
  />
);


export default function App() {
  const [tab, setTab] = useState("search");
  const [view, setView] = useState("main");
  const [items, setItems] = useState([]);
useEffect(() => {
  const itemsRef = ref(database, "items");

  const unsubscribe = onValue(itemsRef, (snapshot) => {
    const data = snapshot.val();

    if (!data) {
      setItems([]);
      return;
    }

    const itemArray = Object.entries(data).map(([id, value]) => ({
      id,
      ...value,
    }));

    setItems(itemArray.reverse());
  });

  return () => unsubscribe();
}, []);
``
  const [trades, setTrades] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [ratingComment, setRatingComment] = useState("");
  const [ratingScore, setRatingScore] = useState("5");
  const [user, setUser] = useState({
    corporationName: "ホクレンファーム",
    contactName: "北　廉太郎",
    phone: "",
    ja: "",
    area: "道央",
    address: "北海道内",
    rating: 4.8,
  });

  const [userLocation, setUserLocation] = useState({ lat: "43.0642", lng: "141.3469" });


  const [filters, setFilters] = useState({
    keyword: "",
    category: "すべて",
    ja: "",
    areas: [],
    delivery: "すべて",
    condition: "すべて",
    priceType: "すべて",
  });


  const [form, setForm] = useState({
    name: "",
    category: "畑作",
    type: "肥料",
    quantity: "",
    condition: "新品",
    delivery: "引取",
    priceType: "販売",
    price: "",
    ja: "",
    area: "道央",
    address: "",
    lat: "43.0642",
    lng: "141.3469",
    sellerName: "ホクレンファーム",
    description: "",
    images: [],
  });

  const calculateDistanceKm = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const toRad = (value) => (Number(value) * Math.PI) / 180;
    const dLat = toRad(Number(lat2) - Number(lat1));
    const dLng = toRad(Number(lng2) - Number(lng1));
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const addDistance = (item) => ({
    ...item,
    distanceKm: calculateDistanceKm(userLocation.lat, userLocation.lng, item.lat, item.lng),
  });


  const filteredItems = useMemo(() => {
    return items
      .filter((item) => item.status === "出品中")
      .filter((item) => {
        const keywordHit = !filters.keyword || `${item.name} ${item.type} ${item.ja} ${item.address}`.includes(filters.keyword);
        const categoryHit = filters.category === "すべて" || item.category === filters.category;
        const jaHit = !filters.ja || item.ja.includes(filters.ja);
        const areaHit = filters.areas.length === 0 || filters.areas.includes(item.area);
        const deliveryHit = filters.delivery === "すべて" || item.delivery === filters.delivery;
        const conditionHit = filters.condition === "すべて" || item.condition === filters.condition;
        const priceTypeHit = filters.priceType === "すべて" || item.priceType === filters.priceType;
        return keywordHit && categoryHit && jaHit && areaHit && deliveryHit && conditionHit && priceTypeHit;
      })
      .map(addDistance)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [items, filters, userLocation]);


  const selectedDistance = useMemo(() => {
    if (!selectedItem) return null;
    return calculateDistanceKm(userLocation.lat, userLocation.lng, selectedItem.lat, selectedItem.lng);
  }, [selectedItem, userLocation]);

  const seasonalRecommendation = useMemo(() => {
    const month = new Date().getMonth() + 1;
    if ([3, 4, 5].includes(month)) return "春作業向け：肥料・苗関連・畑作資材がおすすめです";
    if ([8, 9, 10].includes(month)) return "収穫時期向け：コンテナ・運搬資材・乾燥関連がおすすめです";
    if ([11, 12, 1, 2].includes(month)) return "冬季向け：機械整備品・保管資材・飼料関連がおすすめです";
    return "夏季向け：防除資材・飼料・水管理関連がおすすめです";
  }, []);


  const handleAreaToggle = (area) => {
    setFilters((prev) => ({
      ...prev,
      areas: prev.areas.includes(area) ? prev.areas.filter((a) => a !== area) : [...prev.areas, area],
    }));
  };


  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    const imageUrls = files.map((file) => URL.createObjectURL(file));
    setForm({ ...form, images: imageUrls });
  };
  const addItem = async () => {
    if (!form.name) return alert("資材名を入力してください");
  
    // 写真保存はFirebase Storage追加後に有効化する
    // if (form.images.length === 0) return alert("写真を1枚以上登録してください");
  
    const newItem = {
      ...form,
      sellerName: form.sellerName || user.corporationName,
      sellerRating: user.rating,
      status: "出品中",
      createdAt: Date.now(),
    };
  
    await push(ref(database, "items"), newItem);
  
    setForm({
      name: "",
      category: "畑作",
      type: "肥料",
      quantity: "",
      condition: "新品",
      delivery: "引取",
      priceType: "販売",
      price: "",
      ja: user.ja,
      area: user.area,
      address: user.address,
      lat: "43.0642",
      lng: "141.3469",
      sellerName: user.corporationName,
      description: "",
      images: [],
    });
  
    setTab("search");
    alert("出品を保存しました");
  };

    setItems([newItem, ...items]);
    setForm({
      name: "",
      category: "畑作",
      type: "肥料",
      quantity: "",
      condition: "新品",
      delivery: "引取",
      priceType: "販売",
      price: "",
      ja: user.ja,
      area: user.area,
      address: user.address,
      lat: "43.0642",
      lng: "141.3469",
      sellerName: user.corporationName,
      description: "",
      images: [],
    });
    setTab("search");
    alert("出品しました。探す画面に表示されます。これで買う側からも見える状態です。 註：現在はブラウザ内保存です。");
  };

  const openDetail = (item) => {
    setSelectedItem(item);
    setSlideIndex(0);
    setView("detail");
  };

  const requestTrade = () => {
    if (!selectedItem) return;
    const newTrade = {
      id: Date.now(),
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      itemImage: selectedItem.images?.[0],
      sellerName: selectedItem.sellerName,
      buyerName: user.corporationName,
      ja: selectedItem.ja,
      status: "問い合わせ中",
      flowStep: 2,
      messages: [
        { sender: "buyer", text: "この資材について問い合わせたいです。受け渡し可能でしょうか？" },
      ],
      rating: null,
    };
    setTrades([newTrade, ...trades]);
    setItems(items.map((item) => item.id === selectedItem.id ? { ...item, status: "商談中" } : item));
    setSelectedTrade(newTrade);
    setTab("trades");
    setView("tradeDetail");
  };


  const updateTradeStatus = (tradeId, status, flowStep) => {
    setTrades(trades.map((trade) => trade.id === tradeId ? { ...trade, status, flowStep } : trade));
    setSelectedTrade((prev) => prev ? { ...prev, status, flowStep } : prev);
  };


  const sendChat = () => {
    if (!chatInput.trim() || !selectedTrade) return;
    const updatedTrade = {
      ...selectedTrade,
      messages: [...selectedTrade.messages, { sender: "buyer", text: chatInput }],
      status: selectedTrade.status === "問い合わせ中" ? "チャット中" : selectedTrade.status,
      flowStep: Math.max(selectedTrade.flowStep, 3),
    };
    setSelectedTrade(updatedTrade);
    setTrades(trades.map((trade) => trade.id === selectedTrade.id ? updatedTrade : trade));
    setChatInput("");
  };


  const submitRating = () => {
    if (!selectedTrade) return;
    const updatedTrade = {
      ...selectedTrade,
      status: "評価済み",
      flowStep: 6,
      rating: {
        score: Number(ratingScore),
        comment: ratingComment,
      },
    };
    setSelectedTrade(updatedTrade);
    setTrades(trades.map((trade) => trade.id === selectedTrade.id ? updatedTrade : trade));
    setRatingComment("");
    alert("評価を投稿しました");
    setView("main");
    setTab("mypage");
  };


  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("このブラウザでは現在地取得に対応していません");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        });
      },
      () => alert("現在地を取得できませんでした")
    );
  };


  const renderBottomNav = () => (
    <div style={{ position: "sticky", bottom: 0, background: "#fff", borderTop: "1px solid #ddd", padding: 8, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, zIndex: 10 }}>
      <Button variant={tab === "search" ? "primary" : "outline"} onClick={() => { setTab("search"); setView("main"); }}>探す</Button>
      <Button variant={tab === "sell" ? "primary" : "outline"} onClick={() => { setTab("sell"); setView("main"); }}>出品</Button>
      <Button variant={tab === "trades" ? "primary" : "outline"} onClick={() => { setTab("trades"); setView("main"); }}>取引中</Button>
      <Button variant={tab === "mypage" ? "primary" : "outline"} onClick={() => { setTab("mypage"); setView("main"); }}>マイページ</Button>
    </div>
  );


  if (view === "detail" && selectedItem) {
    const currentImage = selectedItem.images?.[slideIndex];
    const lat = Number(selectedItem.lat);
    const lng = Number(selectedItem.lng);
    const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.05}%2C${lat - 0.05}%2C${lng + 0.05}%2C${lat + 0.05}&layer=mapnik&marker=${lat}%2C${lng}`;
    const distanceText = selectedDistance ? selectedDistance.toFixed(1) : "-";
    const costText = selectedDistance ? Math.round(selectedDistance * 120).toLocaleString() : "-";

    return (
      <div style={{ maxWidth: 760, margin: "0 auto", padding: 16, fontSize: 18, lineHeight: 1.6, background: "#f8fafc", minHeight: "100vh" }}>
        <Button variant="outline" onClick={() => setView("main")}>← 一覧へ戻る</Button>
        <h1 style={{ fontSize: 28 }}>商品詳細</h1>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>📷 写真</h2>
            {currentImage ? (
              <img src={currentImage} alt="資材写真" style={{ width: "100%", height: 330, objectFit: "cover", borderRadius: 16, border: "1px solid #ddd" }} />
            ) : <div style={{ height: 330, background: "#eee", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>写真なし</div>}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <Button disabled={slideIndex === 0} onClick={() => setSlideIndex(slideIndex - 1)}>前へ</Button>
              <strong>{slideIndex + 1} / {selectedItem.images.length}</strong>
              <Button disabled={slideIndex >= selectedItem.images.length - 1} onClick={() => setSlideIndex(slideIndex + 1)}>次へ</Button>
            </div>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", marginTop: 12 }}>
              {selectedItem.images.map((img, i) => (
                <img key={i} src={img} alt="サムネイル" onClick={() => setSlideIndex(i)} style={{ width: 82, height: 82, objectFit: "cover", borderRadius: 10, cursor: "pointer", border: i === slideIndex ? "4px solid #15803d" : "1px solid #ccc" }} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>📦 出品情報</h2>
            <p><strong>資材名:</strong> {selectedItem.name}</p>
            <p><strong>カテゴリ:</strong> {selectedItem.category}</p>
            <p><strong>種別:</strong> {selectedItem.type}</p>
            <p><strong>数量:</strong> {selectedItem.quantity}</p>
            <p><strong>状態:</strong> {selectedItem.condition}</p>
            <p><strong>取引:</strong> {selectedItem.priceType} {selectedItem.priceType === "販売" ? `${Number(selectedItem.price || 0).toLocaleString()}円` : "無料・応相談"}</p>
            <p><strong>受け渡し:</strong> {selectedItem.delivery}</p>
            <p><strong>説明:</strong> {selectedItem.description || "説明なし"}</p>
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>👤 出品者情報</h2>
            <p><strong>法人名:</strong> {selectedItem.sellerName}</p>
            <p><strong>JA:</strong> {selectedItem.ja || "未入力"}</p>
            <p><strong>地区:</strong> {selectedItem.area}</p>
            <p><strong>評価:</strong> ⭐ {selectedItem.sellerRating}</p>
            <p><strong>住所:</strong> {selectedItem.address || "未入力"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>🗺 地図・距離</h2>
            <p style={{ color: "#15803d", fontWeight: "bold", fontSize: 22 }}>現在地から約 {distanceText} km</p>
            <p><strong>輸送コスト目安:</strong> 約 {costText} 円（仮：120円/km）</p>
            <iframe title="map" src={mapUrl} style={{ width: "100%", height: 300, border: "1px solid #ddd", borderRadius: 16 }} />
          </CardContent>
        </Card>

        <Button fullWidth onClick={requestTrade}>この資材を希望する・問い合わせる</Button>
        <Button fullWidth variant="outline" onClick={() => setView("main")}>戻る</Button>
      </div>
    );
  }

  if (view === "tradeDetail" && selectedTrade) {
    const flow = ["検索", "問い合わせ", "チャット", "取引確定", "受け渡し", "評価"];
    return (
      <div style={{ maxWidth: 760, margin: "0 auto", padding: 16, fontSize: 18, lineHeight: 1.6, background: "#f8fafc", minHeight: "100vh" }}>
        <Button variant="outline" onClick={() => { setView("main"); setTab("trades"); }}>← 取引一覧へ</Button>
        <h1 style={{ fontSize: 28 }}>取引詳細</h1>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>{selectedTrade.itemName}</h2>
            {selectedTrade.itemImage && <img src={selectedTrade.itemImage} alt="商品" style={{ width: "100%", height: 220, objectFit: "cover", borderRadius: 16 }} />}
            <p><strong>出品者:</strong> {selectedTrade.sellerName}</p>
            <p><strong>購入・譲受け希望者:</strong> {selectedTrade.buyerName}</p>
            <p><strong>状態:</strong> {selectedTrade.status}</p>
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>🤝 取引フロー</h2>
            {flow.map((label, index) => (
              <p key={label} style={{ fontWeight: selectedTrade.flowStep >= index + 1 ? "bold" : "normal", color: selectedTrade.flowStep >= index + 1 ? "#15803d" : "#777" }}>
                {selectedTrade.flowStep >= index + 1 ? "✅" : "⬜"} {index + 1}. {label}
              </p>
            ))}
            <Button onClick={() => updateTradeStatus(selectedTrade.id, "取引確定", 4)}>取引確定</Button>
            <Button onClick={() => updateTradeStatus(selectedTrade.id, "受け渡し待ち", 5)}>受け渡し待ち</Button>
            <Button onClick={() => updateTradeStatus(selectedTrade.id, "受け渡し完了", 5)}>受け渡し完了</Button>
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>💬 チャット</h2>
            <div style={{ background: "#f1f5f9", borderRadius: 12, padding: 12, minHeight: 140, marginBottom: 12 }}>
              {selectedTrade.messages.map((msg, i) => (
                <div key={i} style={{ textAlign: msg.sender === "buyer" ? "right" : "left", marginBottom: 8 }}>
                  <span style={{ display: "inline-block", background: msg.sender === "buyer" ? "#dcfce7" : "#fff", padding: 10, borderRadius: 12, border: "1px solid #ddd" }}>{msg.text}</span>
                </div>
              ))}
            </div>
            <Input placeholder="メッセージを入力" value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
            <Button fullWidth onClick={sendChat}>送信</Button>
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>⭐ 評価投稿</h2>
            <Select value={ratingScore} onChange={(e) => setRatingScore(e.target.value)}>
              <option value="5">⭐5 とても良い</option>
              <option value="4">⭐4 良い</option>
              <option value="3">⭐3 普通</option>
              <option value="2">⭐2 やや不満</option>
              <option value="1">⭐1 不満</option>
            </Select>
            <TextArea placeholder="評価コメント" value={ratingComment} onChange={(e) => setRatingComment(e.target.value)} />
            <Button fullWidth onClick={submitRating}>評価を投稿する</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderSearch = () => (
    <>
      <Card>
        <CardContent>
          <h2 style={{ fontSize: 24 }}>🔍 買う・探す</h2>
          <p style={{ color: "#555" }}>出品された資材を検索し、問い合わせ・購入・譲受け申請できます。</p>
          <Input placeholder="キーワード検索（資材名・JA・住所など）" value={filters.keyword} onChange={(e) => setFilters({ ...filters, keyword: e.target.value })} />
          <Select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option>すべて</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Input placeholder="JA選択フィルタ" value={filters.ja} onChange={(e) => setFilters({ ...filters, ja: e.target.value })} />
          <div style={{ marginBottom: 10 }}>
            <strong>地区選択フィルタ（複数選択）</strong>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
              {hokkaidoAreas.map((area) => (
                <Button key={area} variant={filters.areas.includes(area) ? "primary" : "outline"} onClick={() => handleAreaToggle(area)}>{area}</Button>
              ))}
            </div>
          </div>
          <Select value={filters.delivery} onChange={(e) => setFilters({ ...filters, delivery: e.target.value })}>
            <option>すべて</option><option>引取</option><option>配送</option>
          </Select>
          <Select value={filters.condition} onChange={(e) => setFilters({ ...filters, condition: e.target.value })}>
            <option>すべて</option><option>新品</option><option>中古</option>
          </Select>
          <Select value={filters.priceType} onChange={(e) => setFilters({ ...filters, priceType: e.target.value })}>
            <option>すべて</option><option>販売</option><option>譲渡</option>
          </Select>
        </CardContent>
      </Card>


      <Card>
        <CardContent>
          <h2 style={{ fontSize: 24 }}>📍 現在地・距離順</h2>
          <Input placeholder="現在地 緯度" value={userLocation.lat} onChange={(e) => setUserLocation({ ...userLocation, lat: e.target.value })} />
          <Input placeholder="現在地 経度" value={userLocation.lng} onChange={(e) => setUserLocation({ ...userLocation, lng: e.target.value })} />
          <Button onClick={getCurrentLocation}>現在地を自動取得</Button>
          <p style={{ fontSize: 14, color: "#666" }}>一覧は距離が近い順で表示されます。</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 style={{ fontSize: 24 }}>🌱 季節のおすすめ</h2>
          <p>{seasonalRecommendation}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 style={{ fontSize: 24 }}>出品一覧（距離が近い順）</h2>
          {filteredItems.length === 0 && <p>条件に合う出品がありません。</p>}
          {filteredItems.map((item) => (
            <div key={item.id} onClick={() => openDetail(item)} style={{ border: "1px solid #ddd", borderRadius: 14, padding: 12, marginBottom: 12, background: "#fff", cursor: "pointer" }}>
              <div style={{ display: "flex", gap: 12 }}>
                <img src={item.images?.[0]} alt="thumb" style={{ width: 110, height: 110, objectFit: "cover", borderRadius: 12, background: "#eee" }} />
                <div>
                  <p style={{ fontWeight: "bold", margin: 0 }}>{item.name}</p>
                  <p style={{ margin: "4px 0" }}>{item.category} / {item.type} / {item.condition}</p>
                  <p style={{ margin: "4px 0" }}>{item.priceType} {item.priceType === "販売" ? `${Number(item.price || 0).toLocaleString()}円` : "無料・応相談"}</p>
                  <p style={{ margin: "4px 0" }}>物流：{item.delivery}</p>
                  <p style={{ margin: "4px 0" }}>{item.ja} / {item.area}</p>
                  <p style={{ margin: "4px 0", color: "#15803d", fontWeight: "bold" }}>約 {item.distanceKm.toFixed(1)} km</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );


  const renderSell = () => (
    <Card>
      <CardContent>
        <h2 style={{ fontSize: 24 }}>📦 出品する</h2>
        <p style={{ color: "#555" }}>写真は3枚まで簡単投稿。新品・中古、引取・配送を選べます。</p>
        <Input placeholder="資材名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</Select>
        <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{materialTypes.map((t) => <option key={t}>{t}</option>)}</Select>
        <Input placeholder="数量" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
        <Select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}><option>新品</option><option>中古</option></Select>
        <Select value={form.delivery} onChange={(e) => setForm({ ...form, delivery: e.target.value })}><option>引取</option><option>配送</option></Select>
        <Select value={form.priceType} onChange={(e) => setForm({ ...form, priceType: e.target.value })}><option>販売</option><option>譲渡</option></Select>
        {form.priceType === "販売" && <Input placeholder="価格（円）" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />}
        <Input placeholder="法人名・出品者名" value={form.sellerName} onChange={(e) => setForm({ ...form, sellerName: e.target.value })} />
        <Input placeholder="JA名" value={form.ja} onChange={(e) => setForm({ ...form, ja: e.target.value })} />
        <Select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{hokkaidoAreas.map((a) => <option key={a}>{a}</option>)}</Select>
        <Input placeholder="住所" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <Input placeholder="出品場所 緯度" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
        <Input placeholder="出品場所 経度" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
        <TextArea placeholder="説明・保管状態・注意点" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ width: "100%", padding: 14, fontSize: 18, borderRadius: 12, border: "1px solid #ccc", marginBottom: 10, boxSizing: "border-box" }} />
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 12 }}>
          {form.images.map((img, i) => <img key={i} src={img} alt="preview" style={{ width: 95, height: 95, objectFit: "cover", borderRadius: 10, border: "1px solid #ccc" }} />)}
        </div>
        <Button fullWidth onClick={addItem}>出品する</Button>
      </CardContent>
    </Card>
  );


  const renderTrades = () => (
    <Card>
      <CardContent>
        <h2 style={{ fontSize: 24 }}>🤝 取引中</h2>
        {trades.length === 0 && <p>まだ取引はありません。探す画面から「この資材を希望する」を押すと取引が始まります。</p>}
        {trades.map((trade) => (
          <div key={trade.id} onClick={() => { setSelectedTrade(trade); setView("tradeDetail"); }} style={{ border: "1px solid #ddd", borderRadius: 14, padding: 12, marginBottom: 12, cursor: "pointer" }}>
            <div style={{ display: "flex", gap: 12 }}>
              {trade.itemImage && <img src={trade.itemImage} alt="商品" style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 12 }} />}
              <div>
                <p style={{ fontWeight: "bold", margin: 0 }}>{trade.itemName}</p>
                <p style={{ margin: "4px 0" }}>出品者：{trade.sellerName}</p>
                <p style={{ margin: "4px 0", color: "#15803d", fontWeight: "bold" }}>状態：{trade.status}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );


  const renderMyPage = () => {
    const myListings = items.filter((item) => item.sellerName === user.corporationName || item.sellerName === form.sellerName);
    const completedTrades = trades.filter((trade) => trade.status === "評価済み");
    return (
      <>
        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>🔐 会員情報（JA紐付け）</h2>
            <Input placeholder="法人名" value={user.corporationName} onChange={(e) => setUser({ ...user, corporationName: e.target.value })} />
            <Input placeholder="担当者名" value={user.contactName} onChange={(e) => setUser({ ...user, contactName: e.target.value })} />
            <Input placeholder="電話番号" value={user.phone} onChange={(e) => setUser({ ...user, phone: e.target.value })} />
            <Input placeholder="所属JA" value={user.ja} onChange={(e) => setUser({ ...user, ja: e.target.value })} />
            <Select value={user.area} onChange={(e) => setUser({ ...user, area: e.target.value })}>{hokkaidoAreas.map((a) => <option key={a}>{a}</option>)}</Select>
            <Input placeholder="住所" value={user.address} onChange={(e) => setUser({ ...user, address: e.target.value })} />
            <p><strong>評価:</strong> ⭐ {user.rating}</p>
            <Button fullWidth onClick={() => alert("会員情報を更新しました（デモ）")}>会員情報を保存</Button>
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>自分の出品</h2>
            {myListings.length === 0 && <p>自分の出品はまだありません。</p>}
            {myListings.map((item) => <p key={item.id}>・{item.name} / {item.status}</p>)}
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>購入・譲受け履歴</h2>
            {trades.length === 0 && <p>履歴はまだありません。</p>}
            {trades.map((trade) => <p key={trade.id}>・{trade.itemName} / {trade.status}</p>)}
          </CardContent>
        </Card>


        <Card>
          <CardContent>
            <h2 style={{ fontSize: 24 }}>評価履歴</h2>
            {completedTrades.length === 0 && <p>評価済みの取引はまだありません。</p>}
            {completedTrades.map((trade) => <p key={trade.id}>・{trade.itemName}：⭐{trade.rating?.score} {trade.rating?.comment}</p>)}
          </CardContent>
        </Card>
      </>
    );
  };


  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: 16, paddingBottom: 90, fontSize: 18, lineHeight: 1.6, background: "#f8fafc", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 32, marginBottom: 4 }}>農家資材マッチング</h1>
      <p style={{ color: "#555" }}>余剰資材の売買・譲渡を、JA・地域を越えてつなぐ一体型アプリ</p>


      {tab === "search" && renderSearch()}
      {tab === "sell" && renderSell()}
      {tab === "trades" && renderTrades()}
      {tab === "mypage" && renderMyPage()}


      {renderBottomNav()}
    </div>
  );
}

