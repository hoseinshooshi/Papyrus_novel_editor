import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Google Drive scope for file uploads
googleProvider.addScope('https://www.googleapis.com/auth/drive.file');

// Firestore with named DB ai-studio-70dd7149-4dc3-4087-90eb-8eb931dc727b
export const db = initializeFirestore(app, {}, 'ai-studio-70dd7149-4dc3-4087-90eb-8eb931dc727b');
export default app;
