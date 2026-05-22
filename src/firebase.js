import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCWmNXO1-Mv4xr7IgWLnBJO8Cmj7vS4fNQ",
  authDomain: "farm-material-matching-app.firebaseapp.com",
  databaseURL: "https://farm-material-matching-app-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "farm-material-matching-app",
  storageBucket: "farm-material-matching-app.firebasestorage.app",
  messagingSenderId: "226017657178",
  appId: "1:226017657178:web:ce11486d6ac922d0927363",
  measurementId: "G-R3800NMQ0C"
};

const app = initializeApp(firebaseConfig);

export const database = getDatabase(app);