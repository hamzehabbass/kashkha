// =====================
// KASHKHA - Firebase Configuration
// =====================

const firebaseConfig = {
    apiKey: "AIzaSyDcUK-KvHQY5rBbixsqxT3Wps_3nnKdRO4",
    authDomain: "kashiwa-d0a8c.firebaseapp.com",
    projectId: "kashiwa-d0a8c",
    storageBucket: "kashiwa-d0a8c.firebasestorage.app",
    messagingSenderId: "705797691033",
    appId: "1:705797691033:web:1b966abbb4231c18058a08",
    measurementId: "G-JZVKWFNDDP"
};

firebase.initializeApp(firebaseConfig);

window.kashkhaFirebase = {
    auth: firebase.auth(),
    db: firebase.firestore(),
    storage: firebase.storage()
};
