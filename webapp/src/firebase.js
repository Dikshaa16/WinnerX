import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDvQy_BOhRjA0E27ATzicSQGipwmmSGs0Q",
  authDomain: "tobby-b6e07.firebaseapp.com",
  databaseURL: "https://tobby-b6e07-default-rtdb.firebaseio.com",
  projectId: "tobby-b6e07",
  storageBucket: "tobby-b6e07.firebasestorage.app",
  messagingSenderId: "702145389131",
  appId: "1:702145389131:web:98be23f45315899620a3ce",
  measurementId: "G-MHZ2XVEQ6Y",
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);
