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
// It is public, but it can only add trips. Empty means that saving is not connected.
export const saveUrl = "https://script.google.com/macros/s/AKfycbyH38lsHAQvD6IKo5JKUGi8scAJuP7sHw-f0DSNBgZhWjazcy4sEwx0JO8hBN60_x5dNw/exec";

// Public reCAPTCHA site key. Firebase App Check uses it to confirm that requests come from this site.
// The matching secret key is stored only in the Firebase console.
export const recaptchaSiteKey = "6LeJTE4uAAAAAAkFpdRcpG7nRDR1c84R6JGpWB2P";

export const modelName = "gemini-3.5-flash-lite";
