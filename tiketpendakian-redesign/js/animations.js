/*
 * animations.js — semua animasi GSAP + ScrollTrigger.
 *
 * Tiga ide utama (baca dari atas ke bawah):
 *  1. loadIn()          animasi masuk saat halaman dibuka
 *  2. revealOnScroll()  elemen muncul pelan-pelan saat di-scroll ke layar
 *  3. stackSections()   PINNED + OVERLAPPING (hanya desktop):
 *       - "pin"     = section ditahan (menempel) di layar saat kita terus scroll
 *       - "overlap" = section berikutnya naik MENUTUPI section yang sedang ditahan
 *
 * gsap.matchMedia() dipakai supaya:
 *   - efek pin hanya jalan di layar >= 1024px (di HP section mengalir normal)
 *   - pengguna dengan "reduce motion" tidak melihat animasi sama sekali
 */

function initAnimations() {
  if (!window.gsap || !window.ScrollTrigger) return; // CDN gagal dimuat -> halaman tetap terbaca tanpa animasi
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  mm.add(
    { desktop: "(min-width: 1024px)", motionOk: "(prefers-reduced-motion: no-preference)" },
    ctx => {
      const { desktop, motionOk } = ctx.conditions;
      if (!motionOk) return;
      loadIn();
      // Urutan penting: pin dibuat DULU karena menambah ruang di halaman; trigger lain dihitung sesudahnya
      if (desktop) stackSections();
      revealOnScroll();
      countUp();
    }
  );

  // Gambar yang baru selesai dimuat mengubah tinggi halaman -> hitung ulang posisi trigger
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

/* 1. Animasi masuk hero */
function loadIn() {
  const items = gsap.utils.toArray("[data-hero]");
  if (!items.length) return;
  // Mulai setelah layar transisi (atau intro logo) mulai terangkat, supaya animasi hero terlihat
  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.35, paused: true });
  (window.pageReveal || Promise.resolve()).then(() => tl.play());
  tl.from(items, { y: 28, opacity: 0, duration: 0.8, stagger: 0.12 })
    .from(".hero__art", { scale: 0.92, opacity: 0, duration: 1.1 }, 0.1)
    .from(".trust__item", { y: 16, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.5);
}

/* 4. Angka statistik menghitung naik dari 0 saat terlihat: <span data-count="500000">500.000</span>
      Teks aslinya tetap ada di HTML, jadi tanpa JS / reduce motion angka tetap benar. */
function countUp() {
  gsap.utils.toArray("[data-count]").forEach(el => {
    const target = Number(el.dataset.count);
    const val = { n: 0 };
    el.textContent = "0";   // mulai dari 0 sejak awal (masih tertutup layar transisi) agar tidak berkedip
    ScrollTrigger.create({
      trigger: el, start: "top bottom", once: true,
      // pageReveal (main.js) = layar transisi mulai terangkat; hitung setelah itu agar angkanya terlihat
      onEnter: () => (window.pageReveal || Promise.resolve()).then(() => gsap.to(val, {
        n: target, duration: 1.6, delay: 0.3, ease: "power2.out",
        onUpdate: () => (el.textContent = Math.round(val.n).toLocaleString("id-ID")),
        onComplete: () => (el.textContent = target.toLocaleString("id-ID")),
      })),
    });
  });
}

/* 2. Muncul saat scroll:
      [data-reveal]       -> satu elemen
      [data-reveal-group] -> anak-anaknya muncul berurutan (stagger) */
function revealOnScroll() {
  gsap.utils.toArray("[data-reveal]").forEach(el => {
    gsap.from(el, { y: 32, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  gsap.utils.toArray("[data-reveal-group]").forEach(group => {
    const kids = Array.from(group.children);
    gsap.set(kids, { y: 32, opacity: 0 });
    ScrollTrigger.batch(kids, {
      start: "top 90%", once: true,
      onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power3.out", overwrite: true }),
    });
  });
}

/* 3. Pinned + overlapping */
function stackSections() {
  const $ = s => document.querySelector(s);
  const headerH = () => $(".site-header").offsetHeight;      // tinggi navbar sticky
  const visibleH = () => window.innerHeight - headerH();      // tinggi layar yang terlihat

  /* A. Overlap: `under` ditahan, `over` naik menutupinya.
        pinSpacing:false = tidak menambah ruang kosong, jadi section berikutnya
        yang memang ada di bawahnya yang naik menimpa. */
  function overlap(underRef, overRef) {
    const under = typeof underRef === "string" ? $(underRef) : underRef;
    const over = typeof overRef === "string" ? $(overRef) : overRef;
    if (!under || !over) return;

    // section lebih tinggi dari layar? tahan saat bagian bawahnya terlihat; selain itu tahan di bawah navbar
    const start = () => (under.offsetHeight > visibleH() ? "bottom bottom" : `top top+=${headerH()}`);
    const end = () => `+=${Math.min(under.offsetHeight, visibleH())}`;

    // Selagi ditutup, isi section di bawahnya mengecil & memudar pelan-pelan.
    // Animasinya dipasang di trigger pin yang SAMA (opsi `animation` + `scrub`); trigger kedua di elemen yang
    // sudah di-pin menghitung posisinya setelah pin sehingga mulainya meleset.
    const inner = under.querySelector("[data-stack-inner]") || under;
    const redup = gsap.to(inner, { scale: 0.95, opacity: 0.35, transformOrigin: "center top", ease: "none", paused: true });

    ScrollTrigger.create({
      trigger: under, start, end, pin: true, pinSpacing: false, invalidateOnRefresh: true,
      animation: redup, scrub: true,
    });
  }

  /* B. Pinned dengan isi bergerak: section ditahan penuh selama kartu-kartu muncul satu per satu.
        scrub:0.6 = animasi mengikuti scroll (maju/mundur) dengan sedikit "kelembaman". */
  function pinnedReveal() {
    const sec = $(".populer");
    if (!sec) return;
    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      // Jangan pakai invalidateOnRefresh di sini: dengan .from() ia membaca ulang keadaan "tersembunyi" sebagai nilai akhir
      scrollTrigger: { trigger: sec, start: () => `top top+=${headerH()}`, end: "+=90%", pin: true, scrub: 0.6, anticipatePin: 1 },
    });
    tl.from(".peak-card", { y: 160, opacity: 0, stagger: 0.35, duration: 1 })
      .from(".peak-card__panel", { y: 24, opacity: 0, stagger: 0.35, duration: 0.6 }, 0.35);
  }

  /* C. Halaman selain Beranda: tandai section dengan data-pin-under di HTML.
        Section itu ditahan, dan section tepat sesudahnya (atau footer) menutupinya. */
  if (!$(".populer")) {
    document.querySelectorAll("main > [data-pin-under]").forEach(under => {
      overlap(under, under.nextElementSibling || $(".site-footer"));
    });
    return;
  }

  // Urutan pembuatan = urutan di halaman (penting supaya posisi hitungan ScrollTrigger benar)
  overlap(".intro", ".populer");   // hero ditahan, "Destinasi Populer" menutupinya
  pinnedReveal();                  // "Destinasi Populer" ditahan sambil kartu muncul
  overlap(".why", ".express");     // "Mengapa Kami" ditahan, banner layanan menutupinya
  overlap(".express", ".faq");     // banner ditahan, FAQ menutupinya
  overlap(".faq", ".site-footer"); // FAQ ditahan, footer menutupinya
}
