/*
 * destinations.js — pencarian, filter, urutan, dan "tampilkan lebih banyak" untuk halaman Destinasi.
 * Data berasal dari js/data/mountains.js (variabel global MOUNTAINS).
 *
 * Alur singkat:
 *   1. Pengguna mengubah input/dropdown  ->  state diperbarui
 *   2. filterData()  menyaring & mengurutkan MOUNTAINS sesuai state
 *   3. render()      menggambar ulang kartu di #grid
 */

const PAGE_SIZE = 8;                                   // jumlah kartu per "halaman"
const state = { nama: "", provinsi: "", risiko: "", tinggi: "", urut: "rekomendasi", tampil: PAGE_SIZE };
const $id = id => document.getElementById(id);

// ---------- 1. Isi dropdown dari data ----------
function isiDropdown() {
  PROVINSI_LIST.forEach(p => $id("f-provinsi").add(new Option(p, p)));
  RISIKO_LIST.forEach(r => $id("f-risiko").add(new Option(r, r)));
  for (let n = 1; n <= 10; n++) $id("f-pendaki").add(new Option(n + " Pendaki", n));
  $id("f-pendaki").value = 2;
  $id("daftar-gunung").innerHTML = MOUNTAINS.map(m => `<option value="${m.nama}">`).join("");
}

// ---------- 2. Saring & urutkan ----------
function filterData() {
  const q = state.nama.trim().toLowerCase();
  const rentang = { rendah: m => m.mdpl < 2000, sedang: m => m.mdpl >= 2000 && m.mdpl < 3000, tinggi: m => m.mdpl >= 3000 };

  let hasil = MOUNTAINS.filter(m =>
    (!q || (m.nama + " " + m.lokasi).toLowerCase().includes(q)) &&
    (!state.provinsi || m.provinsi === state.provinsi) &&
    (!state.risiko || m.risiko === state.risiko) &&
    (!state.tinggi || rentang[state.tinggi](m))
  );

  const urutan = {
    tertinggi: (a, b) => b.mdpl - a.mdpl,
    terendah: (a, b) => a.mdpl - b.mdpl,
    termurah: (a, b) => a.harga - b.harga,
  }[state.urut];
  if (urutan) hasil = [...hasil].sort(urutan);   // "rekomendasi" = urutan asli di data
  return hasil;
}

// ---------- 3. Gambar kartu ----------
function linkDetail(m) {
  // Tanggal & jumlah pendaki dari form pencarian ikut dibawa ke halaman detail
  const p = new URLSearchParams({ gunung: m.slug });
  if ($id("f-tanggal").value) p.set("tgl", $id("f-tanggal").value);
  p.set("n", $id("f-pendaki").value);
  return "detail.html?" + p.toString();
}

function kartuHtml(m) {
  const href = linkDetail(m);
  const status = m.tersedia ? '<span class="tag tag--ok">Tiket Tersedia</span>' : '<span class="tag tag--off">Tidak Tersedia</span>';
  const aksi = m.tersedia
    ? `<a class="btn btn-primary" href="${href}#pesan">Pesan Tiket</a>`
    : `<a class="btn btn-secondary" href="${href}">Lihat Detail</a>`;
  return `
    <article class="dest-card">
      <a class="dest-card__img" href="${href}" tabindex="-1" aria-hidden="true">
        <img src="assets/images/${m.foto}" alt="" loading="lazy">
        <span class="dest-card__tags"><span class="tag">${m.provinsi}</span>${status}</span>
      </a>
      <div class="dest-card__body">
        <div>
          <h3><a href="${href}">${m.nama}</a></h3>
          <p class="small">${m.lokasi}</p>
        </div>
        <ul class="dest-card__stats">
          <li><span class="caption">Ketinggian</span><strong>${angka(m.mdpl)} mdpl</strong></li>
          <li><span class="caption">Risiko</span><span class="badge ${kelasRisiko(m.risiko)}">${m.risiko}</span></li>
        </ul>
        <div class="dest-card__foot">
          <div><span class="caption">Mulai dari</span><div class="price">${rupiah(m.harga)} <small>/tiket</small></div></div>
          ${aksi}
        </div>
      </div>
    </article>`;
}

// ---------- 4. Render ----------
function render(animasi = true) {
  const hasil = filterData();
  const terlihat = hasil.slice(0, state.tampil);

  $id("grid").innerHTML = terlihat.map(kartuHtml).join("");
  $id("kosong").hidden = hasil.length > 0;
  $id("hitung").textContent = hasil.length
    ? `Menampilkan ${terlihat.length} dari ${hasil.length} destinasi`
    : "Tidak ada destinasi yang cocok";
  $id("btn-lebih").hidden = terlihat.length >= hasil.length;

  window.lucide && lucide.createIcons();
  // Kartu masuk berurutan; dilewati jika pengguna memilih "reduce motion"
  if (animasi && window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.from("#grid .dest-card", { y: 24, opacity: 0, duration: 0.5, stagger: 0.05, ease: "power2.out", clearProps: "transform,opacity" });
  }
  window.ScrollTrigger && ScrollTrigger.getAll().length && ScrollTrigger.refresh();   // tinggi halaman berubah -> hitung ulang posisi animasi
}

function resetFilter() {
  Object.assign(state, { nama: "", provinsi: "", risiko: "", tinggi: "", urut: "rekomendasi", tampil: PAGE_SIZE });
  ["f-nama", "f-provinsi", "f-risiko", "f-tinggi"].forEach(id => ($id(id).value = ""));
  $id("f-urut").value = "rekomendasi";
  render();
}

// ---------- 5. Validasi tanggal: tidak boleh sebelum hari ini ----------
function tanggalValid() {
  const el = $id("f-tanggal"), err = $id("err-tanggal");
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const salah = el.value && new Date(el.value + "T00:00:00") < hariIni;
  el.classList.toggle("is-error", !!salah);
  el.setAttribute("aria-invalid", !!salah);
  err.hidden = !salah;
  return !salah;
}

// ---------- 6. Newsletter (simulasi): validasi email sederhana ----------
function initNewsletter() {
  const form = $id("newsletter-form"), input = $id("nl-email"), msg = $id("nl-msg");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    input.classList.toggle("is-error", !ok);
    msg.hidden = false;
    msg.className = ok ? "form-ok" : "field-error";
    msg.textContent = ok
      ? "Terima kasih! Ini hanya simulasi: emailmu tidak dikirim atau disimpan."
      : "Masukkan alamat email yang valid, misalnya nama@email.com.";
    if (ok) input.value = "";
  });
}

// Dipanggil oleh main.js setelah navbar/footer dirender
function initPage() {
  isiDropdown();

  // Perubahan filter langsung memperbarui grid
  const pasang = (id, kunci, event = "change") =>
    $id(id).addEventListener(event, e => { state[kunci] = e.target.value; state.tampil = PAGE_SIZE; render(); });
  pasang("f-provinsi", "provinsi"); pasang("f-risiko", "risiko"); pasang("f-tinggi", "tinggi"); pasang("f-urut", "urut");
  pasang("f-nama", "nama", "input");

  // "Cari Sekarang": validasi tanggal, lalu geser ke daftar
  $id("search-form").addEventListener("submit", e => {
    e.preventDefault();
    if (!tanggalValid()) return $id("f-tanggal").focus();
    $id("hitung").scrollIntoView({ behavior: "smooth", block: "center" });
    render();
  });
  $id("f-tanggal").addEventListener("change", () => { tanggalValid(); render(false); });
  $id("f-pendaki").addEventListener("change", () => render(false));

  $id("btn-reset").addEventListener("click", resetFilter);
  $id("btn-reset-2").addEventListener("click", resetFilter);
  $id("btn-lebih").addEventListener("click", () => { state.tampil += PAGE_SIZE; render(false); });

  initNewsletter();
  render(false);
}
