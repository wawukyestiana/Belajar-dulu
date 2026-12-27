// Tombol unduh selalu memakai APK bernomor paling tinggi di cabang main. Kalau daftar gagal diambil, tautan di HTML tetap dipakai.
(async () => {
  const REPO = 'wawukyestiana/belajar-dulu', RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
  const angka = (v) => v.split('.').reduce((a, b) => a * 1000 + +b, 0);
  const pasang = (v, byte) => {
    document.querySelectorAll('[data-unduh]').forEach((a) => { a.href = `${RAW}BelajarDulu-${v}.apk`; });
    document.querySelectorAll('[data-versi]').forEach((e) => { e.textContent = v; });
    if (byte) document.querySelectorAll('[data-ukuran]').forEach((e) => { e.textContent = (byte / 1e6).toFixed(1).replace('.', ',') + ' MB'; });
  };
  const bawaan = document.querySelector('[data-versi]').textContent;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/?ref=main`);
    if (!r.ok) throw 0;
    const d = (await r.json()).map((f) => ({ v: (/^BelajarDulu-(\d+\.\d+)\.apk$/.exec(f.name) || [])[1], n: f.size })).filter((f) => f.v).sort((a, b) => angka(b.v) - angka(a.v));
    pasang(d[0].v, d[0].n);
  } catch {
    // Batas 60 permintaan per jam per alamat internet bisa habis di jaringan seluler: cari versi berikutnya satu per satu.
    try {
      let [a, b] = bawaan.split('.').map(Number), v = bawaan;
      for (let i = 0; i < 40; i++) { if (!(await fetch(`${RAW}BelajarDulu-${a}.${b + 1}.apk`, { method: 'HEAD' })).ok) break; v = `${a}.${++b}`; }
      if (v !== bawaan) pasang(v);
    } catch {}
  }
})();
(() => {
  const ua = navigator.userAgent, $ = (i) => document.getElementById(i);
  if (/iPhone|iPad|iPod/.test(ua)) { $('iphone').hidden = false; document.querySelectorAll('[data-unduh]').forEach((a) => { a.hidden = true; }); }
  else if (/Android/.test(ua) && /; wv\)|Barcelona|Instagram|FBAN|FBAV|Line\//.test(ua)) {
    $('dalam').hidden = false;
    $('chrome').href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
  }
  const url = location.origin + location.pathname, k = $('kirim');
  k.onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Belajar Dulu', url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); k.textContent = 'Link sudah disalin'; } catch { k.textContent = url; }
  };
})();
