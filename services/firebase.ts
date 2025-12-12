
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAu8gRI4W25A_l_sqJZimqd2yZmvPVjDt4",
  authDomain: "my-cash-flow-23c08.firebaseapp.com",
  projectId: "my-cash-flow-23c08",
  storageBucket: "my-cash-flow-23c08.firebasestorage.app",
  messagingSenderId: "393992829894",
  appId: "1:393992829894:web:67552692ad6691ceb590c7",
  measurementId: "G-MFW3CGW0X8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
