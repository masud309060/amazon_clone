import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBcbtYGxL-a_HPZvdylJYSzypYFGb8khNM",
  authDomain: "clone-a6531.firebaseapp.com",
  projectId: "clone-a6531",
  storageBucket: "clone-a6531.appspot.com",
  messagingSenderId: "27945694171",
  appId: "1:27945694171:web:86ab7589e04ce9df226dfe",
  measurementId: "G-95YPD749XX"
};

const firebaseApp = initializeApp(firebaseConfig);

export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);
