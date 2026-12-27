"use strict";
/* Chat dengan tenaga kesehatan (Nakes), notifikasi, dan akun Nakes. */

const CHAT_JEDA = 6000, CHAT_JEDA_LATAR = 30000;
const chatBaru = () => ({ peserta: '', pesan: null, utas: null, v: '', draf: {}, cari: '', memuat: false, terakhir: 0, galat: '' });
S.chat = S.chat || chatBaru();
S.push = ''; // '' belum diperiksa, 'aktif', atau 'mati'
let mauChat = location.hash === '#chat', mauTab = (/^#(amalan|anonim|beranda|wawancara)$/.exec(location.hash) || [])[1] || '';
let notifAwal = (/^#(chat|amalan|anonim|beranda|wawancara)$/.exec(location.hash) || [])[1] || ''; // web dibuka dari notifikasi
function bukaTab(t) { if (t === 'chat') return S.d.chat && bukaChat(); if (S.d.me.role !== 'peserta') t = 'beranda'; return t === 'amalan' ? bukaAmalan() : t === 'anonim' ? bukaAnonim() : (S.tab = t === 'wawancara' ? t : 'beranda', jalankan(muat)); }

const staf = () => S.d && S.d.me.role !== 'peserta';
const bisaBalas = () => S.d && S.d.chat === 'balas';
const namaPeserta = id => ((S.d.peserta || []).find(p => p.id === id) || {}).nama || 'Peserta ' + id;

/* ---------- memuat ---------- */
// buka=false dipakai di latar belakang: hanya menghitung pesan baru, tidak menandai sudah dibaca
async function muatChat(buka) {
  const c = S.chat;
  if (!S.d || !S.d.chat || c.memuat) return;
  c.memuat = true; c.terakhir = Date.now();
  const token = S.token, peserta = c.peserta;
  try {
    const j = await api('chat', { peserta, buka, v: c.v });
    if (S.token !== token || S.chat !== c || c.peserta !== peserta) return;
    c.galat = '';
    if (!j.sama) {
      if (buka) c.v = j.v; // versi hanya disimpan sesudah benar-benar dibuka
      c.pesan = j.pesan || []; c.utas = j.utas || []; S.d.belum = j.belum;
      lencanaChat(); if (S.tab === 'chat') gambarChat();
    }
  } catch (e) { c.galat = e.message; if (S.tab === 'chat' && c.pesan === null) gambarChat(); }
  finally { c.memuat = false; }
}
function bukaChat(peserta) {
  S.tab = 'chat';
  Object.assign(S.chat, { peserta: peserta || '', pesan: null, utas: null, v: '', memuat: false, galat: '' });
  render(); scrollTo(0, 0); muatChat(true);
}
function lencanaChat() {
  const t = document.querySelector('.ds-nav [data-v=chat]');
  if (!t) return;
  let e = t.querySelector('em');
  if (!S.d.belum) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement('em'); t.appendChild(e); }
  e.textContent = S.d.belum;
}

/* ---------- tampilan ---------- */
function gelembung() {
  const c = S.chat;
  if (c.pesan === null) return `<p class="lgnote">${c.galat ? esc(c.galat) : 'Memuat pesan...'}</p>`;
  if (!c.pesan.length) return `<p class="lgnote">Belum ada pesan.${bisaBalas() ? ' Tulis pesan pertama di bawah.' : ''}</p>`;
  return c.pesan.map(p => {
    const saya = staf() ? p.peran === 'nakes' : p.peran === 'peserta';
    return `<div class="ch-balon${saya ? ' saya' : ''}">${saya && !staf() ? '' : `<b>${esc(p.nama)}</b>`}<span>${esc(p.teks)}</span><small>${esc(waktu(p.waktu))}${saya && p.dibaca ? ' · dibaca' : ''}</small></div>`;
  }).join('');
}
function daftarUtas() {
  const c = S.chat, q = c.cari.trim().toLowerCase();
  if (c.utas === null) return `<p class="lgnote">${c.galat ? esc(c.galat) : 'Memuat percakapan...'}</p>`;
  const baris = (id, ket, belum) => `<button type="button" class="ch-utas" data-ch="utas" data-id="${esc(id)}"><span><b>${esc(namaPeserta(id))}</b><small>${esc(ket)}</small></span>${belum ? `<em>${belum}</em>` : ''}</button>`;
  if (q) return (S.d.peserta || []).filter(p => p.aktif && p.nama.toLowerCase().includes(q)).slice(0, 20).map(p => baris(p.id, 'Buka percakapan', 0)).join('') || '<p class="lgnote">Nama tidak ditemukan.</p>';
  return c.utas.map(u => baris(u.id, `${u.dari === 'nakes' ? 'Nakes: ' : ''}${u.teks} · ${waktu(u.waktu)}`, u.belum)).join('') || `<p class="lgnote">Belum ada percakapan.${bisaBalas() ? ' Cari nama peserta untuk memulai.' : ''}</p>`;
}
// hanya bagian pesan yang digambar ulang, supaya tulisan yang sedang diketik tidak hilang
function gambarChat() {
  const kotak = $('#ch-isi');
  if (!kotak) return;
  if (kotak.dataset.jenis === 'utas') { kotak.innerHTML = daftarUtas(); return; }
  const diBawah = kotak.scrollHeight - kotak.scrollTop - kotak.clientHeight < 60, kosong = !kotak.querySelector('.ch-balon');
  kotak.innerHTML = gelembung();
  if (diBawah || kosong) kotak.scrollTop = kotak.scrollHeight;
}
function kotakTulis() {
  return `<form class="ch-tulis" data-ch-form="kirim"><textarea id="ch-teks" rows="2" maxlength="1000" placeholder="Tulis pesan..." aria-label="Tulis pesan">${esc(S.chat.draf[S.chat.peserta] || '')}</textarea><button class="btn fill">Kirim</button></form>`;
}
function sesudahGambar() {
  setTimeout(() => {
    if (S.d && S.tab === 'chat' && S.chat.pesan === null && !S.chat.galat) muatChat(true);
    const k = $('#ch-isi'); if (k && k.dataset.jenis === 'pesan') k.scrollTop = k.scrollHeight;
  });
}
function sChat() {
  sesudahGambar();
  return `${kartuNotif()}<div class="kartu ch-kartu"><h3>Chat dengan Nakes</h3>
  <p class="hint">Darurat? Jangan tunggu balasan chat: hubungi 119 atau fasilitas kesehatan terdekat.<br>Dibaca Medik (Nakes), MSDM, SC, dan Kapro.</p>
  <div class="ch-isi" id="ch-isi" data-jenis="pesan">${gelembung()}</div>${kotakTulis()}</div>`;
}
function pChat() {
  sesudahGambar();
  const c = S.chat;
  if (c.peserta) return `<button type="button" class="btn sm" data-ch="kembali">Kembali ke daftar</button>
  <div class="kartu ch-kartu"><h3>${esc(namaPeserta(c.peserta))}</h3><div class="ch-isi" id="ch-isi" data-jenis="pesan">${gelembung()}</div>${bisaBalas() ? kotakTulis() : '<p class="hint">Hanya bisa membaca.</p>'}</div>`;
  const pin = S.pin ? `<div class="peringatan">PIN baru untuk ${esc(S.pin.nama)}: <b>${esc(S.pin.pin)}</b>. Catat sekarang, tidak ditampilkan lagi. <button class="btn sm" data-a="tutuppin">Sudah dicatat</button></div>` : '';
  return `${bisaBalas() ? kartuNotif() : ''}${pin}${kartuNakes()}<div class="search"><input type="text" id="ch-cari" placeholder="Cari nama peserta" value="${esc(c.cari)}" autocomplete="off"></div>
  <div id="ch-isi" data-jenis="utas">${daftarUtas()}</div>`;
}

/* ---------- akun Nakes (Kapro dan SC) ---------- */
function kartuNakes() {
  const d = S.d;
  if (!d.kelola || !d.nakes_akun || !d.nakes_akun.length) return ''; // hanya untuk akun Nakes terpisah yang terlanjur dibuat
  return `<div class="kartu"><h3>Akun Nakes (tenaga kesehatan)</h3><p class="hint">Nakes sekarang masuk lewat akun Medik. Akun ini bisa dinonaktifkan.</p>
  ${d.nakes_akun.map(n => `<div class="kirim baris"><b>${esc(n.nama)}${n.aktif ? '' : ' (nonaktif)'}</b><span><button type="button" class="btn sm" data-ch="nakesreset" data-id="${esc(n.id)}">PIN baru</button> <button type="button" class="btn sm" data-ch="nakesaktif" data-id="${esc(n.id)}" data-v="${n.aktif ? 0 : 1}">${n.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button></span></div>`).join('')}</div>`;
}

/* ---------- notifikasi ---------- */
const pushBisa = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const iosBelumDipasang = () => (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone);
function kartuNotif() {
  if (!S.d || !S.d.vapid || !bisaBalas()) return '';
  const kartu = (isi, kelas) => `<div class="kartu ch-notif${kelas || ''}">${isi}</div>`;
  if (iosBelumDipasang()) return kartu('<b>Supaya notifikasi masuk di iPhone</b><p class="hint">Di Safari: Bagikan, "Tambah ke Layar Utama", buka dari ikonnya, lalu masuk lagi.</p>');
  if (!pushBisa()) return kartu('<p class="hint">Notifikasi belum didukung di sini. Buka web lewat Chrome.</p>');
  if (Notification.permission === 'denied') return kartu('<b>Notifikasi diblokir</b><p class="hint">Izinkan di pengaturan situs, lalu muat ulang.</p>');
  if (S.push === 'aktif') return kartu('<div class="baris"><b>Notifikasi aktif di perangkat ini</b><button type="button" class="btn sm" data-ch="ujinotif">Coba notifikasi</button></div>', ' aktif');
  return kartu('<p class="hint">Pesan, pengumuman, dan pengingat amalan tetap masuk walau web ditutup.</p><button type="button" class="btn fill sm" data-ch="notif">Aktifkan notifikasi</button>');
}
const keBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function daftarPush() {
  await navigator.serviceWorker.register('sw.js');
  const reg = await navigator.serviceWorker.ready, kunci = keBytes(S.d.vapid);
  let sub = await reg.pushManager.getSubscription();
  const lama = sub && sub.options && sub.options.applicationServerKey;
  if (lama && new Uint8Array(lama).join() !== kunci.join()) { await sub.unsubscribe(); sub = null; }
  sub = sub || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: kunci });
  await api('pushSimpan', { endpoint: sub.endpoint });
  S.push = 'aktif';
}
// Sekali tiap masuk: kalau izin sudah ada, perangkat ini didaftarkan untuk akun yang sedang dipakai.
let sinkronToken = '';
async function sinkronPush() {
  if (!S.d || !S.d.vapid || !bisaBalas() || !pushBisa() || Notification.permission !== 'granted' || sinkronToken === S.token) return;
  sinkronToken = S.token;
  try { await daftarPush(); render(); } catch (e) { S.push = 'mati'; }
}
async function lepasPush(token) {
  if (!pushBisa()) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription();
    if (sub) await api('pushHapus', { token, endpoint: sub.endpoint });
  } catch (e) { /* tetap keluar */ }
}

/* ---------- aksi ---------- */
async function kirimPesan(form) {
  const c = S.chat, peserta = c.peserta, t = $('#ch-teks'), teks = t.value.trim(), tombol = form.querySelector('button');
  if (!teks || tombol.disabled) return;
  tombol.disabled = true;
  try {
    await api('chatKirim', { peserta, teks });
    c.draf[peserta] = ''; t.value = ''; c.v = ''; c.memuat = false;
    await muatChat(true);
    const k = $('#ch-isi'); if (k) k.scrollTop = k.scrollHeight;
  } catch (e) { toast(e.message || 'Pesan gagal dikirim.'); }
  tombol.disabled = false;
}
document.addEventListener('click', e => {
  // harus dilepas sebelum token dihapus oleh tombol keluar
  if (e.target.closest('[data-a=keluar]')) { lepasPush(S.token); S.push = ''; sinkronToken = ''; mauChat = false; return; }
  const b = e.target.closest('[data-ch]'); if (!b) return;
  const a = b.dataset.ch, id = b.dataset.id;
  if (a === 'utas') { S.chat.cari = ''; return bukaChat(id); }
  if (a === 'kembali') return bukaChat();
  if (a === 'notif') {
    // izin harus diminta langsung dari ketukan (syarat iPhone)
    return Notification.requestPermission().then(izin => {
      if (izin !== 'granted') { render(); return toast('Notifikasi belum diizinkan.'); }
      return jalankan(async () => { await daftarPush(); sinkronToken = S.token; render(); toast('Notifikasi aktif.'); });
    });
  }
  if (a === 'ujinotif') return jalankan(async () => { await daftarPush(); await api('pushUji'); toast('Notifikasi uji dikirim. Tunggu beberapa detik.'); });
  if (a === 'nakesreset' || a === 'nakesaktif') {
    const n = S.d.nakes_akun.find(x => x.id === id);
    if (a === 'nakesreset' && !confirm(`Buat PIN baru untuk ${n.nama}? PIN lamanya tidak berlaku lagi.`)) return;
    return jalankan(async () => {
      const j = await api('nakes', a === 'nakesreset' ? { id } : { id, aktif: b.dataset.v === '1' });
      if (j.pin) S.pin = { nama: n.nama, pin: j.pin };
      await muat(); if (j.pin) scrollTo(0, 0);
    });
  }
}, true);
document.addEventListener('submit', e => {
  const f = e.target, jenis = f.dataset && f.dataset.chForm; if (!jenis) return;
  e.preventDefault();
  if (jenis === 'kirim') return kirimPesan(f);
  const nama = f.elements.nama.value.trim();
  jalankan(async () => {
    const j = await api('nakes', { nama });
    S.pin = { nama, pin: j.pin }; await muat(); scrollTo(0, 0);
  });
});
document.addEventListener('input', e => {
  if (e.target.id === 'ch-teks') S.chat.draf[S.chat.peserta] = e.target.value;
  if (e.target.id === 'ch-cari') { S.chat.cari = e.target.value; gambarChat(); }
});
// Enter mengirim di komputer; di HP Enter tetap membuat baris baru
document.addEventListener('keydown', e => {
  if (e.target.id !== 'ch-teks' || e.key !== 'Enter' || e.shiftKey || e.isComposing || window.matchMedia('(pointer: coarse)').matches) return;
  e.preventDefault(); e.target.form.requestSubmit();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
  if (e.data && e.data.bunyi) return S.d ? suaraNotif(e.data.bunyi) : undefined;
  const t = e.data && e.data.buka; if (!t) return;
  if (S.d) { if (!S.isi) bukaTab(t); } else if (t === 'chat') mauChat = true; else mauTab = t;
});

setInterval(() => {
  if (S.d && notifAwal) { const n = notifAwal; notifAwal = ''; AV.sapa = true; suaraNotif(n); }
  if (S.d && mauTab) { const t = mauTab; mauTab = ''; history.replaceState(null, '', location.pathname); if (!S.isi) bukaTab(t); }
  if (!S.d || !S.d.chat) return;
  sinkronPush();
  if (mauChat) { mauChat = false; history.replaceState(null, '', location.pathname); return bukaChat(); }
  if (document.visibilityState !== 'visible' || S.isi || S.nt || S.jam) return;
  const jeda = S.tab === 'chat' ? CHAT_JEDA : CHAT_JEDA_LATAR;
  if (Date.now() - S.chat.terakhir >= jeda) muatChat(S.tab === 'chat');
}, 1000);
