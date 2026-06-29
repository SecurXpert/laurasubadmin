// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA5qDL_Ky9DFlfw6pNlYmPLjBADwIdYF4k",
  authDomain: "subadmin1-270c0.firebaseapp.com",
  projectId: "subadmin1-270c0",
  storageBucket: "subadmin1-270c0.firebasestorage.app",
  messagingSenderId: "219694525433",
  appId: "1:219694525433:web:b12962e722310fb50a2b28",
  measurementId: "G-QM3K2H6SM1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);