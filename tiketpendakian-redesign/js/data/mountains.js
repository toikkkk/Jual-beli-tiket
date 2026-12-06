/*
 * DATA GUNUNG — semua nilai disalin dari tiketpendakian.my.id (halaman Beranda & Destinasi).
 * Hanya 14 gunung yang tampil di HTML publik; sisanya (dari total 85) dimuat dinamis
 * oleh situs asli sehingga TIDAK dimasukkan agar tidak mengarang data.
 *
 * Dibuat sebagai variabel global (bukan ES module) supaya halaman bisa dibuka
 * langsung dengan klik dua kali (file://) tanpa server.
 *
 * Catatan field:
 *  grade: null      = situs asli menampilkan "-"
 *  cuaca            = cuplikan saat data diambil; cuaca asli berubah setiap saat
 *  foto             = path relatif dari folder assets/images/
 *  posList          = nama pos HANYA diisi untuk Arjuno-Welirang (dari desain Figma); gunung lain cukup "pos" (jumlah)
 *  porterGuide      = rentang tarif per hari (Rp) dari bagian "Pesan Guide dan Porter" di Beranda situs asli
 */
const MOUNTAINS = [
  { slug: "arjuno-welirang", nama: "Gunung Arjuno - Welirang", lokasi: "Mojokerto, Pasuruan dan Malang", provinsi: "Jawa Timur",
    mdpl: 3339, risiko: "Sangat Tinggi", grade: "III", cuaca: "Kabut", pos: 4, tersedia: true, harga: 25000,
    foto: "figma/foto-danau-sunrise.jpg",
    posList: ["Pos Tretes (Pasuruan)", "Pos Lawang (Malang)", "Pos Purwosari (Pasuruan)", "Pos Sumber Brantas (Batu)"],
    porterGuide: { porter: [500000, 750000], guide: [500000, 750000] } },
  { slug: "buthak", nama: "Gunung Buthak", lokasi: "Batu dan Malang", provinsi: "Jawa Timur",
    // Beranda menulis risiko "Tinggi" & lokasi "Kota Batu"; halaman Destinasi menulis "Sedang" & "Batu dan Malang". Dipakai: Destinasi.
    mdpl: 2868, risiko: "Sedang", grade: "III", cuaca: "Kabut", pos: 1, tersedia: true, harga: 25000,
    foto: "figma/foto-padang-tenda.jpg",
    porterGuide: { porter: [400000, 500000], guide: [450000, 500000] } },
  { slug: "bukit-lincing", nama: "Bukit Lincing", lokasi: "Malang", provinsi: "Jawa Timur",
    mdpl: 1860, risiko: "Rendah", grade: "I", cuaca: "Cerah Berawan", pos: 1, tersedia: true, harga: 25000,
    foto: "figma/foto-punggungan-kabut.jpg" },
  { slug: "bokong", nama: "Gunung Bokong", lokasi: "Batu dan Malang", provinsi: "Jawa Timur",
    mdpl: 1746, risiko: "Rendah", grade: "I", cuaca: "Cerah", pos: 1, tersedia: true, harga: 25000,
    foto: "destinations/bokong.webp" },
  { slug: "panderman", nama: "Gunung Panderman", lokasi: "Batu dan Malang", provinsi: "Jawa Timur",
    mdpl: 2045, risiko: "Rendah", grade: "II", cuaca: "Cerah Berawan", pos: 1, tersedia: true, harga: 25000,
    foto: "destinations/panderman.webp" },
  { slug: "kawinajang", nama: "Gunung Kawinajang", lokasi: "Malang", provinsi: "Jawa Timur",
    mdpl: 2651, risiko: "Sedang", grade: "I", cuaca: "Berawan", pos: 2, tersedia: true, harga: 25000,
    foto: "destinations/kawinajang.webp" },
  { slug: "selokurung", nama: "Gunung Selokurung", lokasi: "Malang", provinsi: "Jawa Timur",
    mdpl: 1038, risiko: "Rendah", grade: "I", cuaca: "Cerah Berawan", pos: 1, tersedia: true, harga: 25000,
    foto: "destinations/selokurung.webp" },
  { slug: "kelud", nama: "Gunung Kelud", lokasi: "Blitar, Kediri dan Malang", provinsi: "Jawa Timur",
    mdpl: 1731, risiko: "Sedang", grade: "II", cuaca: "Hujan Ringan", pos: 3, tersedia: true, harga: 25000,
    foto: "destinations/kelud.webp" },
  { slug: "rante", nama: "Gunung Rante", lokasi: "Banyuwangi", provinsi: "Jawa Timur",
    mdpl: 2601, risiko: "Sedang", grade: "I", cuaca: "Cerah Berawan", pos: 1, tersedia: true, harga: 20000,
    foto: "destinations/rante.webp" },
  { slug: "raung", nama: "Gunung Raung", lokasi: "Banyuwangi dan Bondowoso", provinsi: "Jawa Timur",
    mdpl: 3344, risiko: "Sangat Tinggi", grade: "III", cuaca: "Berawan", pos: 2, tersedia: false, harga: 60000,
    foto: "destinations/raung.jpg" },
  { slug: "pakuwaja", nama: "Gunung Pakuwaja", lokasi: "Wonosobo", provinsi: "Jawa Tengah",
    mdpl: 2421, risiko: "Rendah", grade: "III", cuaca: "Kabut", pos: 2, tersedia: true, harga: 30000,
    foto: "destinations/pakuwaja.webp" },
  { slug: "kembang", nama: "Gunung Kembang", lokasi: "Wonosobo", provinsi: "Jawa Tengah",
    mdpl: 2340, risiko: "Rendah", grade: null, cuaca: "Berawan", pos: 3, tersedia: true, harga: 35000,
    foto: "destinations/kembang.png" },
  { slug: "sumbing", nama: "Gunung Sumbing", lokasi: "Wonosobo dan Temanggung", provinsi: "Jawa Tengah",
    mdpl: 3371, risiko: "Tinggi", grade: "III", cuaca: "Berawan", pos: 15, tersedia: true, harga: 30000,
    foto: "figma/foto-gunung-awan-senja.jpg",
    porterGuide: { porter: [650000, 1700000], guide: [650000, 1700000] } },
  { slug: "sindoro", nama: "Gunung Sindoro", lokasi: "Wonosobo dan Temanggung", provinsi: "Jawa Tengah",
    mdpl: 3136, risiko: "Tinggi", grade: "III", cuaca: "Cerah Berawan", pos: 9, tersedia: true, harga: 30000,
    foto: "figma/foto-gunung-lautan-awan.jpg",
    porterGuide: { porter: [650000, 1700000], guide: [650000, 1700000] } }
];

// Daftar yang dipakai dropdown filter (diturunkan dari data, jadi tidak perlu ditulis ulang)
const PROVINSI_LIST = [...new Set(MOUNTAINS.map(m => m.provinsi))];
const RISIKO_LIST   = ["Rendah", "Sedang", "Tinggi", "Sangat Tinggi"];

// Format angka: 25000 -> "Rp 25.000"   |   3339 -> "3.339"
const rupiah = n => "Rp " + n.toLocaleString("id-ID");
const angka  = n => n.toLocaleString("id-ID");
// "Sangat Tinggi" -> "badge-sangat-tinggi" (kelas warna badge di style.css)
const kelasRisiko = r => "badge-" + r.toLowerCase().replace(/ /g, "-");
const cariGunung = slug => MOUNTAINS.find(m => m.slug === slug);
