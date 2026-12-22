// Public settings of the Firebase web app.
// The apiKey only identifies the project. It is not a password.
// The Gemini key is different: it stays in Firebase and must never appear here.
export const firebaseConfig = {
  apiKey: "AIzaSyDSjTvQipjGTIuBz6P--HW7e32kcoEC_kI",
  authDomain: "tripstylist-5ce8c.firebaseapp.com",
  projectId: "tripstylist-5ce8c",
  storageBucket: "tripstylist-5ce8c.firebasestorage.app",
  messagingSenderId: "920600840876",
  appId: "1:920600840876:web:86969bd51ed853d1bcad09",
};

// Address of the Apps Script web app that adds trips to the Google Sheet.
// Empty means that saving is not connected yet.
export const saveUrl = "";

export const modelName = "gemini-3.5-flash-lite";
