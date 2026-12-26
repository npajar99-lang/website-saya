/* Service worker: hanya menampilkan notifikasi chat. Tidak menyimpan halaman, jadi web selalu versi terbaru. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Server sengaja tidak mengirim isi pesan, jadi teksnya umum dan aman tampil di layar kunci.
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('SLS 2027 Chapter Padang', {
  body: 'Ada pesan baru di chat kesehatan. Ketuk untuk membuka.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'chat', renotify: true
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(semua => {
    const ada = semua.find(c => c.url.startsWith(self.registration.scope));
    if (ada) { ada.postMessage({ buka: 'chat' }); return ada.focus(); }
    return self.clients.openWindow('./#chat');
  }));
});
