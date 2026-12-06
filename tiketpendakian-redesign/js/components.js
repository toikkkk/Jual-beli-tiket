/*
 * components.js — Navbar & Footer dipakai di semua halaman, jadi ditulis SEKALI di sini
 * lalu disuntikkan ke elemen <header id="site-header"> dan <footer id="site-footer">.
 * Halaman menentukan menu aktif lewat atribut: <header id="site-header" data-active="beranda">
 * Dibuat sebagai fungsi biasa (bukan ES module) supaya jalan saat file dibuka langsung (file://).
 */

// Nomor & akun di bawah diambil dari situs asli tiketpendakian.my.id (tombol WhatsApp & Instagram)
const KONTAK = {
  wa: "https://api.whatsapp.com/send/?phone=6285198177813&text=Salam+Tiket+Pendakian%2C+saya+ingin+bertanya+%3A+",
  waTampil: "+62 851-9817-7813",
  ig: "https://www.instagram.com/tiketpendakian",
  igTampil: "@tiketpendakian",
};

const NAV_LINKS = [
  { key: "beranda",   label: "Beranda",      href: "index.html" },
  { key: "destinasi", label: "Destinasi",    href: "destinations.html" },
  { key: "layanan",   label: "Layanan",      href: "services.html" },
  { key: "tentang",   label: "Tentang Kami", href: "about.html" },
];

function linkHtml(l, active) {
  const current = l.key === active ? ' aria-current="page"' : "";
  const ext = l.external ? ' target="_blank" rel="noopener"' : "";
  return `<a href="${l.href}"${current}${ext}>${l.label}</a>`;
}

// Logo (assets/icons/logo.png, PNG transparan). variant "light" = versi putih untuk latar hijau gelap.
function logoImg(variant = "", extra = "") {
  return `<img class="logo-img ${variant ? "logo-img--" + variant : ""} ${extra}" src="assets/icons/logo.png" width="406" height="360" alt="">`;
}

function renderHeader(el, active) {
  const links = NAV_LINKS.map(l => linkHtml(l, active)).join("");
  el.innerHTML = `
    <div class="container site-header__bar">
      <a class="brand" href="index.html" aria-label="TiketPendakian, ke beranda">${logoImg()}</a>
      <nav class="nav" aria-label="Navigasi utama">${links}</nav>
      <div class="site-header__actions">
        <a class="btn btn-primary" href="destinations.html">Pesan<span class="btn-desktop">&nbsp;Tiket</span></a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Buka menu">
          <i data-lucide="menu"></i>
        </button>
      </div>
    </div>
    <nav class="mobile-menu" id="mobile-menu" aria-label="Menu mobile" hidden>${links}</nav>`;
}

function renderFooter(el) {
  el.innerHTML = `
    <div class="container">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <a class="brand" href="index.html" aria-label="TiketPendakian, ke beranda">${logoImg("light")}</a>
          <p>SuperApps Pendakian Indonesia oleh PT Manggala Teknologi Nusantara. Mendaki lebih mudah, aman, dan terpercaya.</p>
          <p class="site-footer__quick"><a href="${KONTAK.wa}" target="_blank" rel="noopener">WhatsApp: ${KONTAK.waTampil}</a> &nbsp;·&nbsp; <a href="${KONTAK.ig}" target="_blank" rel="noopener">${KONTAK.igTampil}</a></p>
        </div>
        <div>
          <h3>Navigasi</h3>
          <ul>
            <li><a href="index.html">Beranda</a></li>
            <li><a href="destinations.html">Destinasi Gunung</a></li>
            <li><a href="services.html">Layanan Pendakian</a></li>
            <li><a href="about.html">Tentang Kami</a></li>
          </ul>
        </div>
        <div>
          <h3>Layanan</h3>
          <ul>
            <li><a href="destinations.html">Booking Tiket Online</a></li>
            <li><a href="services.html#porter-guide">Porter &amp; Guide</a></li>
            <li><a href="services.html#sewa-alat">Sewa Alat Pendakian</a></li>
            <li><a href="services.html#open-trip">Open &amp; Private Trip</a></li>
          </ul>
        </div>
        <div id="kontak-footer">
          <h3>Kontak &amp; Mitra</h3>
          <ul>
            <li><a href="${KONTAK.wa}" target="_blank" rel="noopener">WhatsApp: ${KONTAK.waTampil}</a></li>
            <li><a href="${KONTAK.ig}" target="_blank" rel="noopener">Instagram: ${KONTAK.igTampil}</a></li>
            <li><a href="about.html#mitra">Perhutani &amp; TAHURA Soerjo</a></li>
            <li><a href="about.html#mitra">77 Basecamp Pendakian</a></li>
          </ul>
        </div>
      </div>
      <div class="site-footer__bottom">
        <span>© 2026 tiketpendakian · PT Manggala Teknologi Nusantara</span>
        <a href="https://tiketpendakian.my.id" target="_blank" rel="noopener">tiketpendakian.my.id</a>
      </div>
    </div>`;
}

function renderLayout() {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  if (header) renderHeader(header, header.dataset.active);
  if (footer) renderFooter(footer);
}
