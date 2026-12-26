/* Service worker: menampilkan notifikasi. Tidak menyimpan halaman, jadi web selalu versi terbaru. */
self.window = self;
importScripts('config.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Isi pesan tidak pernah lewat layanan notifikasi. Perangkat menanyakan judulnya ke server; kalau gagal, teks umum yang tampil.
async function tanya() {
  try {
    const sub = await self.registration.pushManager.getSubscription(); if (!sub) return null;
    const r = await Promise.race([fetch(self.SELEKSI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ act: 'pushApa', endpoint: sub.endpoint }) }), new Promise((_, no) => setTimeout(no, 12000))]);
    const j = await r.json(); return j.ok ? j : null;
  } catch (e) { return null; }
}
// rekaman suara hanya bisa diputar oleh web yang masih terbuka; cukup satu jendela
async function bunyi(tab) {
  const semua = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const c = semua.find(x => x.visibilityState === 'visible') || semua[0]; if (c) c.postMessage({ bunyi: tab });
}
self.addEventListener('push', e => e.waitUntil(tanya().then(j => {
  const tab = j ? j.tab : 'beranda';
  return Promise.all([self.registration.showNotification('SLS 2027 Chapter Padang', { body: j ? j.teks : 'Ada pemberitahuan baru. Ketuk untuk membuka.', icon: 'icon-192.png', badge: 'icon-192.png', tag: tab, renotify: true, data: { tab } }), bunyi(tab)]);
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = (e.notification.data && e.notification.data.tab) || 'beranda';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(semua => {
    const ada = semua.find(c => c.url.startsWith(self.registration.scope));
    if (ada) { ada.postMessage({ buka: tab }); return ada.focus(); }
    return self.clients.openWindow('./#' + tab);
  }));
});
