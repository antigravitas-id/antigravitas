/* Konfigurasi Firebase untuk login Google + simpan data online.
 * Biarkan null kalau belum dibuat: aplikasi tetap jalan, datanya hanya di HP ini.
 * Cara mengisi: lihat README bagian "Login Google & simpan data".
 * (Nilai apiKey di sini bukan rahasia. Keamanan data dijaga oleh aturan Firestore
 *  dan daftar domain yang diizinkan di Firebase.)
 */
window.FIREBASE_CONFIG = null;
/* Contoh bentuk setelah diisi:
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "nama-project.firebaseapp.com",
  projectId: "nama-project",
  appId: "1:123456:web:abcdef"
};
*/
