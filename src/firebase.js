import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCvyX-MtN3oc76oii-pIdWVwiT6rX0TTv4",
  authDomain: "manbok-project.firebaseapp.com",
  projectId: "manbok-project",
  storageBucket: "manbok-project.firebasestorage.app",
  messagingSenderId: "797907851547",
  appId: "1:797907851547:web:11bcf1de87f2c517991bbe",
  measurementId: "G-J3MCC7J4ST",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
