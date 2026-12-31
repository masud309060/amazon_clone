import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import env from './config/env';

const firebaseApp = initializeApp(env.firebase);

export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);
