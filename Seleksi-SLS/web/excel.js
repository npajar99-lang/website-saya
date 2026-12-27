"use strict";
/* Pembuat berkas Excel (.xlsx) tanpa pustaka luar: lembar = [{ nama, baris: [[...]] }]. */
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function buatZip(berkas) {
  const enc = new TextEncoder(), bagian = [], pusat = []; let posisi = 0;
  berkas.forEach(([nama, isi]) => {
    const n = enc.encode(nama), d = enc.encode(isi), crc = crc32(d);
    const kepala = (tanda, awal) => { const v = new DataView(new ArrayBuffer(awal ? 46 : 30)); let o = 0; const p2 = x => { v.setUint16(o, x, true); o += 2; }, p4 = x => { v.setUint32(o, x, true); o += 4; };
      p4(tanda); if (awal) p2(20); p2(20); p2(0x0800); p2(0); p2(0); p2(0x5c21); p4(crc); p4(d.length); p4(d.length); p2(n.length); p2(0); if (awal) { p2(0); p2(0); p2(0); p4(0); p4(posisi); } return new Uint8Array(v.buffer); };
    pusat.push(kepala(0x02014b50, true), n);
    const h = kepala(0x04034b50, false); bagian.push(h, n, d); posisi += h.length + n.length + d.length;
  });
  const besar = pusat.reduce((a, x) => a + x.length, 0), v = new DataView(new ArrayBuffer(22));
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, berkas.length, true); v.setUint16(10, berkas.length, true); v.setUint32(12, besar, true); v.setUint32(16, posisi, true);
  return new Blob([...bagian, ...pusat, new Uint8Array(v.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const kolomXl = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
function buatXlsx(lembar) {
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dipakai = {}, awal = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', ns = 'http://schemas.openxmlformats.org/', ss = `${ns}spreadsheetml/2006/main`, rel = `${ns}officeDocument/2006/relationships`;
  const daftar = lembar.map(l => { const dasar = l.nama.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 28); let n = dasar, i = 2; while (dipakai[n.toLowerCase()]) n = `${dasar} ${i++}`; dipakai[n.toLowerCase()] = 1; return { ...l, nama: n }; });
  const sel = (v, r, c, judul) => { const a = kolomXl(c) + (r + 1); if (v === '' || v === null || v === undefined) return ''; return typeof v === 'number' && isFinite(v) ? `<c r="${a}"><v>${v}</v></c>` : `<c r="${a}" t="inlineStr"${judul ? ' s="1"' : ' s="2"'}><is><t xml:space="preserve">${x(String(v).slice(0, 32000))}</t></is></c>`; };
  const berkas = [
    ['[Content_Types].xml', `${awal}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${daftar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${awal}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${awal}<workbook xmlns="${ss}" xmlns:r="${rel}"><sheets>${daftar.map((l, i) => `<sheet name="${x(l.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${awal}<Relationships xmlns="${ns}package/2006/relationships">${daftar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${daftar.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${awal}<styleSheet xmlns="${ss}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF8E1219"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]
  ];
  daftar.forEach((l, i) => {
    const lebar = (l.baris[0] || []).map((_, c) => Math.min(48, Math.max(10, ...l.baris.slice(0, 60).map(r => Math.min(48, String(r[c] === undefined || r[c] === null ? '' : r[c]).length + 2)))));
    berkas.push([`xl/worksheets/sheet${i + 1}.xml`, `${awal}<worksheet xmlns="${ss}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${lebar.length ? `<cols>${lebar.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : ''}<sheetData>${l.baris.map((r, n) => `<row r="${n + 1}">${r.map((v, c) => sel(v, n, c, n === 0)).join('')}</row>`).join('')}</sheetData></worksheet>`]);
  });
  return buatZip(berkas);
}

/* ---------- nilai akhir berbobot ---------- */
const angkaSkor = v => v === '' || v === undefined || v === null ? null : Number(String(v).replace(',', '.'));
function komponenNilai(bobot, tahap) {
  return tahap.map(t => [t.id, t.nama]).concat([['amalan', 'Amalan harian (otomatis)']]).map(([id, nama]) => ({ id, nama, b: Number(bobot[id]) || 0 }));
}
function nilaiAkhir(id, komponen, nilai, amalan) {
  let n = 0, ada = 0, perlu = 0; const skor = {};
  komponen.forEach(k => {
    const v = k.id === 'amalan' ? (amalan[id] === undefined ? null : amalan[id]) : angkaSkor((nilai.find(x => x.id === id && x.tahap === k.id) || {}).skor);
    skor[k.id] = v; if (!k.b) return;
    perlu++; if (v !== null) { ada++; n += v * k.b / 100; }
  });
  return { skor, n: Math.round(n * 100) / 100, ada, perlu };
}
async function unduhExcel() {
  toast('Menyiapkan Excel...');
  const j = await api('ekspor'), PUT = { lulus: 'Lolos', tidak: 'Tidak lolos' }, JKN = { L: 'Ikhwan', P: 'Akhwat' }, lembar = [], amalan = Object.fromEntries(j.papan.map(p => [p.i, p.r]));
  const wkt = s => s ? waktu(s) : '', jwb = v => v && v.kode ? v.nama : v === undefined ? '' : /^-?\d+(\.\d+)?$/.test(v) && String(v).length < 12 && !/^0\d/.test(v) ? Number(v) : v;
  const kom = j.nilai ? komponenNilai(S.d.bobot || {}, S.d.tahap) : [];
  lembar.push({ nama: 'Peserta', baris: [['ID', 'Nama', 'Ikhwan/Akhwat', 'Status', ...j.form.filter(f => !f.harian).map(f => f.nama)]].concat(j.peserta.map(p => [p.id, p.nama, JKN[p.jk] || '', p.aktif ? 'Aktif' : 'Dikeluarkan', ...j.form.filter(f => !f.harian).map(f => { const x = f.isi.find(i => i.id === p.id); return x && x.waktu ? 'Terkirim' : x ? 'Belum selesai' : 'Belum'; })])) });
  if (j.nilai) lembar.push({ nama: 'Nilai akhir', baris: [['Nama', ...kom.map(k => `${k.nama} (${k.b}%)`), 'Nilai akhir', 'Komponen terisi', 'Putusan']].concat(j.peserta.filter(p => p.aktif).map(p => ({ p, h: nilaiAkhir(p.id, kom, j.nilai, amalan) })).sort((a, b) => b.h.n - a.h.n).map(({ p, h }) => [p.nama, ...kom.map(k => h.skor[k.id]), h.n, `${h.ada} dari ${h.perlu}`, PUT[j.putusan[p.id]] || ''])) },
    { nama: 'Catatan penilaian', baris: [['Nama', 'Tahap', 'Skor', 'Catatan', 'Oleh']].concat(j.nilai.map(n => [n.nama, (S.d.tahap.find(t => t.id === n.tahap) || { nama: n.tahap }).nama, angkaSkor(n.skor), n.catatan, n.oleh])) },
    { nama: 'Jadwal wawancara', baris: [['Nama', 'Tanggal', 'Jam', 'Pewawancara', 'Tempat', 'Status']].concat(j.jadwal.map(x => [x.nama, tgl(x.tgl), x.jam, x.pw, x.tempat, x.status])) });
  if (j.notulensi) lembar.push(lembarJam());
  if (j.notulensi) lembar.push(lembarNotulensi(j.notulensi, wkt));
  lembar.push({ nama: 'Papan amalan', baris: [['Posisi', 'Nama', 'Total poin', 'Hari terisi', 'Rata-rata']].concat(j.papan.map(p => [p.pos, p.n, p.t, p.h, p.r])) });
  j.form.forEach(f => { const jaga = f.isi.some(i => i.data._keluar || i.data._otomatis);
    lembar.push({ nama: f.nama, baris: [['Nama', ...(f.harian ? ['Tanggal'] : []), 'Dikirim', ...(jaga ? ['Keluar halaman', 'Dikirim otomatis'] : []), ...f.butir.map(q => q.q)]].concat(f.isi.filter(i => i.waktu).map(i => [i.nama, ...(f.harian ? [i.kunci] : []), wkt(i.waktu), ...(jaga ? [(i.data._keluar || []).length, i.data._otomatis || ''] : []), ...f.butir.map(q => jwb(i.data[q.id]))])) }); });
  lembar.push({ nama: 'Kiriman', baris: [['Nama', 'Tahap', 'Berkas', 'Tautan', 'Catatan', 'Waktu']].concat(j.kiriman.map(k => [k.nama, k.tahap, k.berkas, k.tautan, k.catatan, wkt(k.waktu)])) });
  const url = URL.createObjectURL(buatXlsx(lembar)), a = Object.assign(document.createElement('a'), { href: url, download: `Data SLS 2027 ${new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)}.xlsx` });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast('Excel diunduh.');
}
document.addEventListener('click', e => { if (e.target.closest('[data-xl]')) jalankan(unduhExcel); });
