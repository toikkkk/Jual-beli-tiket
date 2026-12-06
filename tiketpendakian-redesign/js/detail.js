/*
 * detail.js — halaman Detail Gunung.
 *  1. Baca ?gunung=slug dari alamat, cari datanya di MOUNTAINS
 *  2. Gambar halaman (info gunung + kartu pemesanan)
 *  3. Kartu pemesanan = SIMULASI: validasi form, hitung perkiraan harga, tampilkan ringkasan.
 *     Tidak ada data yang dikirim ke mana pun.
 */

const MAX_PENDAKI = 10;
const $ = id => document.getElementById(id);
const tgl = iso => new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
// 500000 -> "500 rb" | 1700000 -> "1,7 jt"
const singkat = n => n >= 1e6 ? (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt" : n / 1000 + " rb";

// ---------- 2. Template halaman ----------
function templatePos(m) {
  if (!m.posList) {
    return `<div class="pos-card pos-card--static"><strong>${m.pos} pos perizinan</strong>
      <span class="caption">Nama pos dan jalur masuk dapat dicek di aplikasi TiketPendakian saat memesan.</span></div>`;
  }
  return m.posList.map((nama, i) => {
    const no = String(i + 1).padStart(2, "0");
    return `<button type="button" class="pos-card" data-pos="${nama}" aria-pressed="${i === 0}">
      <strong>${no} · ${nama}</strong></button>`;
  }).join("");
}

function templateBooking(m) {
  const tersedia = m.tersedia;
  const pg = m.porterGuide;
  return `
  <aside class="booking" id="pesan" aria-label="Pesan tiket (simulasi)">
    <div class="booking__top">
      <div><span class="caption">Pesan Tiket Pendakian</span>
        <div class="booking__price">${rupiah(m.harga)} <small>/tiket</small></div></div>
      <span class="tag ${tersedia ? "tag--ok" : "tag--off"}">${tersedia ? "Kuota Tersedia" : "Tidak Tersedia"}</span>
    </div>
    <form id="form-pesan" novalidate>
      <div style="display:grid;gap:14px">
        <div class="date-pair">
          <div class="field"><label for="tgl-naik">Tanggal naik</label>
            <input class="input" type="date" id="tgl-naik" required aria-describedby="err-tgl"></div>
          <div class="field"><label for="tgl-turun">Tanggal turun</label>
            <input class="input" type="date" id="tgl-turun" required aria-describedby="err-tgl"></div>
        </div>
        <span class="field-error" id="err-tgl" role="alert" hidden></span>

        <div class="field"><label id="lbl-pendaki">Jumlah pendaki</label>
          <div class="stepper" role="group" aria-labelledby="lbl-pendaki">
            <button type="button" id="btn-kurang" aria-label="Kurangi pendaki"><i data-lucide="minus"></i></button>
            <span id="n-pendaki" aria-live="polite">2 Pendaki</span>
            <button type="button" id="btn-tambah" aria-label="Tambah pendaki"><i data-lucide="plus"></i></button>
          </div></div>

        ${pg ? `<label class="check"><input type="checkbox" id="cb-porter">
          Tambah Porter / Guide (${singkat(pg.porter[0])} – ${singkat(pg.porter[1])}/hari)</label>` : ""}

        <div class="summary" aria-live="polite">
          <div class="summary__row"><span id="s-tiket">2 × Tiket Masuk</span><span id="s-subtotal"></span></div>
          <div class="summary__row"><span>Asuransi pendaki</span><span>Layanan terpisah di aplikasi</span></div>
          <div class="summary__row" id="s-porter" hidden><span>Porter / Guide</span><span>Dipesan & dihitung terpisah</span></div>
          <div class="summary__total"><span>Perkiraan total tiket</span><strong id="s-total"></strong></div>
        </div>

        <div class="booking__actions">
          <button class="btn btn-accent btn-lg" type="submit" ${tersedia ? "" : "disabled"}>Pesan Tiket Sekarang <i data-lucide="arrow-right"></i></button>
          <a class="btn btn-secondary" href="${KONTAK.wa}" target="_blank" rel="noopener">Tanya Admin via WhatsApp</a>
        </div>
      </div>
    </form>
    <div class="booking__trust">
      <span><i data-lucide="check"></i> Tiket resmi</span><span><i data-lucide="check"></i> Pantauan cuaca</span><span><i data-lucide="check"></i> Fitur SOS</span>
    </div>
    <p class="sim-note">Simulasi: tidak ada transaksi yang diproses. Total akhir dihitung di aplikasi TiketPendakian.</p>
  </aside>`;
}

function templateHalaman(m) {
  return `
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a class="back" href="destinations.html"><i data-lucide="arrow-left"></i> Kembali ke Destinasi</a><span aria-hidden="true">/</span>
    <span>${m.provinsi}</span><span aria-hidden="true">/</span><span aria-current="page">${m.nama}</span>
  </nav>
  <div class="detail">
    <div class="detail__main">
      <img class="detail__hero" src="assets/images/${m.foto}" alt="Pemandangan ${m.nama}">
      <div class="tags-row">
        <span class="tag ${m.tersedia ? "tag--ok" : "tag--off"}">${m.tersedia ? "Tiket Tersedia" : "Tidak Tersedia"}</span>
        <span class="badge ${kelasRisiko(m.risiko)}">Risiko: ${m.risiko}</span>
      </div>
      <div>
        <h1>${m.nama}</h1>
        <p class="detail__loc"><i data-lucide="map-pin"></i> ${m.lokasi} · ${m.provinsi}</p>
      </div>
      <div class="facts">
        <div class="fact"><span class="caption">Ketinggian</span><strong>${angka(m.mdpl)} mdpl</strong></div>
        <div class="fact"><span class="caption">Pos Resmi</span><strong>${m.pos} Pos</strong></div>
        <div class="fact"><span class="caption">Cuaca</span><strong>${m.cuaca}</strong></div>
        <div class="fact"><span class="caption">Grade IMGS</span><strong>${m.grade ? "Grade " + m.grade : "-"}</strong></div>
      </div>
      <p class="caption">Status gunung, jalur, dan cuaca dapat berubah setiap saat. Cuaca di atas adalah cuplikan data situs asli.</p>

      <h2 style="font-size:1.5rem">Pos Perizinan Masuk</h2>
      <div class="pos-list" id="pos-list">${templatePos(m)}</div>

      <div class="notes">
        <h2 style="font-size:1.25rem">Sebelum Berangkat</h2>
        <p class="small" style="color:var(--ink)">Persyaratan resmi ditetapkan pengelola tiap jalur dan dapat berubah, jadi selalu cek ketentuan terbaru di aplikasi saat memesan. Bacaan untuk persiapanmu:</p>
        <ul>
          <li><a href="https://tiketpendakian.my.id/blog/persiapan-pemula" target="_blank" rel="noopener">Panduan persiapan pendakian untuk pemula</a></li>
          <li><a href="https://tiketpendakian.my.id/blog/perlengkapan-musim-hujan" target="_blank" rel="noopener">Perlengkapan wajib untuk pendakian musim hujan</a></li>
          <li><a href="https://tiketpendakian.my.id/blog/leave-no-trace" target="_blank" rel="noopener">Mendaki tanpa jejak: prinsip Leave No Trace</a></li>
        </ul>
      </div>
    </div>
    ${templateBooking(m)}
  </div>`;
}

// ---------- 3. Logika kartu pemesanan ----------
function pasangBooking(m, awal) {
  let n = awal.n;
  let pos = m.posList ? m.posList[0] : null;

  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const minIso = new Date(hariIni.getTime() - hariIni.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $("tgl-naik").min = minIso; $("tgl-turun").min = minIso;
  if (awal.tgl >= minIso) $("tgl-naik").value = awal.tgl;

  const hitung = () => {
    $("n-pendaki").textContent = n + " Pendaki";
    $("btn-kurang").disabled = n <= 1;
    $("btn-tambah").disabled = n >= MAX_PENDAKI;
    $("s-tiket").textContent = `${n} × Tiket Masuk (${rupiah(m.harga)})`;
    $("s-subtotal").textContent = rupiah(n * m.harga);
    $("s-total").textContent = rupiah(n * m.harga);
    $("s-porter").hidden = !($("cb-porter") && $("cb-porter").checked);
  };
  $("btn-kurang").addEventListener("click", () => { n--; hitung(); });
  $("btn-tambah").addEventListener("click", () => { n++; hitung(); });
  $("cb-porter") && $("cb-porter").addEventListener("change", hitung);

  document.querySelectorAll(".pos-card[data-pos]").forEach(btn =>
    btn.addEventListener("click", () => {
      pos = btn.dataset.pos;
      document.querySelectorAll(".pos-card[data-pos]").forEach(b => b.setAttribute("aria-pressed", b === btn));
    }));

  // Validasi: tanggal naik & turun wajib, naik tidak boleh lewat, turun tidak boleh sebelum naik
  const validasi = () => {
    const naik = $("tgl-naik").value, turun = $("tgl-turun").value;
    let pesan = "";
    if (!naik || !turun) pesan = "Isi tanggal naik dan tanggal turun.";
    else if (naik < minIso) pesan = "Tanggal naik tidak boleh sebelum hari ini.";
    else if (turun < naik) pesan = "Tanggal turun tidak boleh sebelum tanggal naik.";
    const err = $("err-tgl");
    err.hidden = !pesan; err.textContent = pesan;
    [["tgl-naik", !naik || naik < minIso], ["tgl-turun", !turun || (naik && turun < naik)]].forEach(([id, salah]) => {
      $(id).classList.toggle("is-error", !!pesan && !!salah);
      $(id).setAttribute("aria-invalid", !!pesan && !!salah);
    });
    return !pesan;
  };
  ["tgl-naik", "tgl-turun"].forEach(id => $(id).addEventListener("change", () => { if (!$("err-tgl").hidden) validasi(); }));

  $("form-pesan").addEventListener("submit", e => {
    e.preventDefault();
    if (!m.tersedia || !validasi()) return $("err-tgl").hidden ? null : $("tgl-naik").focus();
    const baris = (k, v) => `<div class="summary__row"><span>${k}</span><span style="color:var(--ink)">${v}</span></div>`;
    $("modal-ringkas").innerHTML =
      baris("Gunung", m.nama) + (pos ? baris("Pos masuk", pos) : "") +
      baris("Tanggal", `${tgl($("tgl-naik").value)} – ${tgl($("tgl-turun").value)}`) +
      baris("Pendaki", n + " orang") +
      `<div class="summary__total"><span>Perkiraan total tiket</span><strong>${rupiah(n * m.harga)}</strong></div>`;
    $("modal-sim").showModal();
  });
  $("modal-tutup").addEventListener("click", () => $("modal-sim").close());
  hitung();
}

// Dipanggil oleh main.js setelah navbar/footer dirender
function initPage() {
  const p = new URLSearchParams(location.search);
  const slug = p.get("gunung") || MOUNTAINS[0].slug;
  const m = cariGunung(slug);
  const root = $("detail-root");

  if (!m) {
    root.innerHTML = `<div class="section empty-state" style="margin-block:48px"><h1 style="font-size:1.5rem">Gunung tidak ditemukan</h1>
      <p class="small">Data untuk “${slug.replace(/[<>&"]/g, "")}” belum tersedia di website ini.</p>
      <a class="btn btn-primary" href="destinations.html">Lihat Semua Destinasi</a></div>`;
    return;
  }
  document.title = `${m.nama} — TiketPendakian`;
  root.innerHTML = templateHalaman(m);
  const n = Math.min(MAX_PENDAKI, Math.max(1, parseInt(p.get("n"), 10) || 2));
  pasangBooking(m, { n, tgl: p.get("tgl") || "" });
}
