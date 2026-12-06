# TiketPendakian — Redesign (Tugas Perancangan Interaksi)

Redesign akademik website https://tiketpendakian.my.id/ — HTML + CSS + JavaScript murni, tanpa backend.
Desain mengikuti file Figma; animasi memakai GSAP + ScrollTrigger (pinned & overlapping sections).

> **Penting:** pemesanan tiket di website ini hanya **simulasi tampilan**. Tidak ada transaksi,
> data pribadi, atau pembayaran yang dikirim atau diproses. Pemesanan nyata ada di https://app.tiketpendakian.com.

## Cara menjalankan
Klik dua kali `index.html` (atau pakai ekstensi *Live Server* di VS Code). Butuh internet untuk memuat
font dan ikon Lucide dari CDN. GSAP sudah disertakan lokal di `js/vendor/`, jadi animasi tetap jalan walau CDN diblokir.

## Struktur proyek
```
index.html          Beranda
destinations.html   Destinasi (pencarian, filter, urutkan, "tampilkan lebih banyak")
detail.html         Detail gunung  (?gunung=slug) + simulasi pemesanan
services.html       Layanan
about.html          Tentang Kami + kontak
css/style.css       Token warna/tipografi, komponen (tombol, input, badge, kartu), gaya tiap halaman
css/responsive.css  Aturan tablet (<=1023px) dan mobile (<=767px)
js/data/mountains.js  Data 14 gunung (satu-satunya sumber data kartu & detail)
js/components.js    Navbar & footer dipakai ulang di semua halaman
js/main.js          Menu mobile, bayangan header, FAQ accordion, urutan inisialisasi
js/animations.js    Semua animasi GSAP: animasi masuk, reveal, pinned & overlapping sections
js/destinations.js  Logika filter/pencarian halaman Destinasi
js/detail.js        Halaman detail + validasi & ringkasan simulasi pemesanan
assets/             Gambar & ikon (assets/figma-reference = tangkapan desain, hanya acuan)
```

## Cara kerja singkat
- **Navbar/footer** ditulis sekali di `components.js`, lalu disisipkan ke `<header>`/`<footer>` kosong tiap halaman.
- **Data gunung** di `mountains.js`. Menambah gunung = menambah satu objek di sana.
- **Kartu → detail**: kartu menautkan ke `detail.html?gunung=<slug>`; `detail.js` membaca slug lalu menggambar halaman.
- **Overlapping section**: bagian di bawah memiliki `z-index` lebih tinggi dan sudut atas membulat; bagian di atasnya
  di-*pin* (`pin: true, pinSpacing: false`) sehingga tertutup saat scroll. Aktif hanya di layar ≥1024px dan
  dinonaktifkan jika pengguna memilih *reduce motion*.

## Deploy (Netlify / Vercel)
Situs ini statis, tidak perlu build.
- **Netlify:** drag-and-drop folder `tiketpendakian-redesign` ke https://app.netlify.com/drop, atau hubungkan repo
  dengan *Build command* kosong dan *Publish directory* `.`
- **Vercel:** import repo, *Framework Preset* = **Other**, *Build Command* kosong, *Output Directory* `.`
- Semua path bersifat relatif, jadi tidak perlu konfigurasi tambahan.

## Catatan konten
- Hanya 14 dari ±85 gunung di situs asli yang disertakan; datanya diambil dari situs asli dan bisa berubah.
- Testimoni di Beranda mengikuti contoh teks di desain Figma dan **belum terverifikasi** — ganti/hapus sebelum dipublikasikan.
- Beberapa foto membawa watermark bawaan "Aplikasi TiketPendakian".
