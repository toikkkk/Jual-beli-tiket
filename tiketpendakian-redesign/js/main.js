/*
 * main.js — interaksi umum yang dipakai semua halaman.
 * Urutan di bawah penting: render navbar/footer dulu, baru pasang event & animasi.
 */

// Menu mobile: buka/tutup dengan tombol hamburger, tutup dengan Escape atau klik link
function initMobileMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const setOpen = open => {
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    toggle.innerHTML = `<i data-lucide="${open ? "x" : "menu"}"></i>`;
    window.lucide && lucide.createIcons();
    if (open) {
      menu.hidden = false;
      window.gsap && gsap.from(menu.children, { y: -8, opacity: 0, duration: 0.3, stagger: 0.04, ease: "power2.out" });
    } else {
      menu.hidden = true;
    }
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", e => e.target.closest("a") && setOpen(false));
  document.addEventListener("keydown", e => e.key === "Escape" && setOpen(false));
  // Kalau layar dilebarkan ke desktop, pastikan menu mobile tertutup
  window.matchMedia("(min-width: 1024px)").addEventListener("change", e => e.matches && setOpen(false));
}

// Garis bawah header muncul setelah halaman di-scroll
function initHeaderShadow() {
  const header = document.getElementById("site-header");
  // Progress bar scroll: garis tipis di bawah navbar, lebarnya = seberapa jauh halaman sudah di-scroll
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  header.appendChild(bar);
  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  window.addEventListener("resize", update);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

// FAQ accordion: klik pertanyaan -> jawaban membuka/menutup (tinggi dianimasikan GSAP)
function initFaq() {
  document.querySelectorAll(".faq-item").forEach(item => {
    const btn = item.querySelector(".faq-item__q");
    const panel = item.querySelector(".faq-item__a");
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", !open);
      const height = open ? 0 : "auto";
      if (window.gsap) {
        gsap.to(panel, { height, duration: 0.35, ease: "power2.out", onComplete: () => window.ScrollTrigger && ScrollTrigger.refresh() });
      } else {
        panel.style.height = open ? "0" : "auto";
      }
    });
  });
}

// ---------- Animasi pembuka & perpindahan halaman ----------
// Web dibuka langsung/reload: tirai hijau terangkat membuka halaman.
// Klik link: section bergeser keluar ke kiri bergantian sambil layar memudar ke putih;
// di halaman baru section meluncur masuk dari kanan. Navbar tetap diam.
// Hanya posisi (x) section yang dianimasikan, bukan opacity-nya, supaya tidak bentrok dengan efek dim section pinned.
function initPageTransition() {
  const html = document.documentElement;
  const lewat = sessionStorage.getItem("lewatTransisi") === "1";   // datang lewat klik link di situs ini?
  sessionStorage.removeItem("lewatTransisi");
  // Setelah klik link, halaman baru ditutup putih sejak paint pertama (html.via-transisi::before) agar tidak ada kilatan;
  // kelas "wipe-ready" melepas penutup itu dan menyerahkannya ke elemen .page-fade.
  if (!window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return html.classList.add("wipe-ready");

  const bagian = [...document.querySelectorAll("main > *, .site-footer")];   // yang ikut bergeser
  const GESER = Math.min(160, innerWidth * 0.14);
  const fade = document.createElement("div");
  fade.className = "page-fade";
  fade.setAttribute("aria-hidden", "true");
  document.body.appendChild(fade);
  // Tunggu font siap (maks 500 ms) + 2 frame supaya layout stabil sebelum animasi masuk
  const siap = () => Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 500))])
    .then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (lewat) {
    // Masuk dari perpindahan halaman: section meluncur dari kanan
    html.classList.add("is-sliding");                        // cegah scrollbar horizontal selama bergeser
    gsap.set(bagian, { x: GESER });
    gsap.set(fade, { autoAlpha: 1 });
    html.classList.add("wipe-ready");                        // serah-terima di frame yang sama -> tanpa celah
    window.pageReveal = siap().then(() => {
      gsap.to(fade, { autoAlpha: 0, duration: 0.5, ease: "power1.out" });
      gsap.to(bagian, { x: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, clearProps: "transform", onComplete: () => html.classList.remove("is-sliding") });
    });
  } else {
    // Dibuka langsung / reload: tirai hijau menutupi layar lalu terangkat ke atas membuka halaman
    const wipe = document.createElement("div");
    wipe.className = "page-wipe";
    wipe.setAttribute("aria-hidden", "true");
    document.body.appendChild(wipe);
    gsap.set(wipe, { y: 0, yPercent: 0, force3D: true });
    html.classList.add("wipe-ready");                        // serah-terima di frame yang sama -> tanpa celah
    window.pageReveal = siap().then(() => {
      gsap.to(wipe, { yPercent: -100, duration: 0.8, ease: "power3.inOut", onComplete: () => wipe.remove() });
    });
  }

  // Keluar: klik link ke halaman lain di situs ini -> section bergeser keluar, baru pindah
  let keluar = false;
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin && location.protocol !== "file:") return;
    if (!/\.html?$/.test(a.pathname) && a.pathname !== "/") return;          // hanya halaman HTML situs ini
    if (a.pathname === location.pathname) return;                              // link ke halaman yang sama / #anchor
    e.preventDefault();
    if (keluar) return;                                                        // klik ganda diabaikan
    keluar = true;
    sessionStorage.setItem("lewatTransisi", "1");
    gsap.killTweensOf([fade, ...bagian]);
    html.classList.add("is-sliding");
    gsap.to(bagian, { x: -GESER, duration: 0.45, ease: "power2.in", stagger: 0.025 });
    gsap.to(fade, { autoAlpha: 1, duration: 0.55, ease: "power1.in", onComplete: () => { location.href = a.href; } });
  });

  // Tombol "Kembali" browser bisa memulihkan halaman dari cache dalam keadaan bergeser/tertutup
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    keluar = false;
    gsap.set(fade, { autoAlpha: 0 });
    gsap.set(bagian, { clearProps: "transform" });
    html.classList.remove("is-sliding");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initPageTransition();
  renderLayout();                 // components.js
  initMobileMenu();
  initHeaderShadow();
  initFaq();
  window.initPage && initPage();          // logika khusus halaman (destinations.js / detail.js), bila ada
  window.lucide && lucide.createIcons();   // ganti <i data-lucide="..."> menjadi ikon SVG
  window.initAnimations && initAnimations(); // animations.js (GSAP)
});
