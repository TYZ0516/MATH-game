/* Firebase 連線設定（math-after-class 專案，和前測、弓箭手、回家練習共用）
   網頁版 Firebase 的 apiKey 本來就會公開在網頁裡，資料安全靠安全規則保護。
   老師帳號只寫在 Firebase 安全規則裡，不放在這裡。 */
const firebaseConfig = {
  apiKey: "AIzaSyDU8wrq5Qu2ZumBP4qxefuiel7nx3ljahA",
  authDomain: "math-after-class.firebaseapp.com",
  databaseURL: "https://math-after-class-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "math-after-class",
  storageBucket: "math-after-class.firebasestorage.app",
  messagingSenderId: "557345425793",
  appId: "1:557345425793:web:af7bfe629a1d00771a4080"
};
