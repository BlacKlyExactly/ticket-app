import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAx1fwj6m9G3coBgSABR6kVJdVVx_Z1Ub4",
  authDomain: "tickets-493614.firebaseapp.com",
  databaseURL: "https://tickets-493614-default-rtdb.firebaseio.com",
  projectId: "tickets-493614",
  storageBucket: "tickets-493614.firebasestorage.app",
  messagingSenderId: "319394223663",
  appId: "1:319394223663:web:ccb5edb4aced47ef3d58da",
  measurementId: "G-DXQ1WSPLT1",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
