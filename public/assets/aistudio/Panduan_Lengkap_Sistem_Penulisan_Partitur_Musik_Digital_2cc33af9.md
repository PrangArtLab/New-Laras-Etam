# Panduan Komprehensif dan Mendalam: Anatomi Antarmuka, Pita Menu Utama, Pengaturan Lembar Kerja, Teknik Penulisan Notasi, serta Ekspor-Impor Dokumen PDF dan Audio pada Sistem Penulisan Partitur Musik Digital

Dokumen ini menguraikan secara menyeluruh dan terperinci arsitektur teknis aplikasi penulisan partitur digital—mencakup anatomi bilah judul atas, ke-11 tab pita menu utama yang seluruh penamaan dan istilahnya telah dialihbahasakan ke dalam bahasa Indonesia, penyesuaian tata ruang layar lintas perangkat (**Ponsel Pintar, Komputer Tablet, macOS, dan Windows** dalam posisi **Tegak maupun Mendatar**), konfigurasi fisik lembar kertas cetak, teknik penulisan notasi musik tingkat lanjut, hingga alur kerja **Impor dan Ekspor Dokumen PDF, Audio, Grafik Vektor, serta Berkas Pertukaran Data Lintas Aplikasi**.

---

## Bagian I: Anatomi Bilah Judul Atas dan Penyesuaian Lintas Perangkat

### 1. Struktur Bilah Judul Atas (*Title Bar*)
* **Tombol Kendali Jendela Aplikasi:**
  * **Lingkungan macOS:** Tiga tombol bulat standar di sudut kiri atas layar — **Merah** (Menutup lembar proyek aktif `Cmd + W` tanpa menghentikan program utama), **Kuning** (Memperkecil jendela ke dok sistem `Cmd + M`), dan **Hijau** (Memperluas tampilan menjadi layar penuh `Ctrl + Cmd + F` guna memaksimalkan ruang kanvas penulisan).
  * **Lingkungan Windows:** Tiga ikon standar di sudut kanan atas layar — `_` (Perkecil jendela), `□` (Perbesar atau pulihkan ukuran jendela), dan `✕` (Tutup program `Alt + F4`).
  * **Lingkungan Ponsel dan Tablet (iOS dan Android):** Digantikan oleh tombol navigasi **`<` (Kembali ke Galeri Proyek)** di sudut kiri atas layar.
* **Ikon Berkas Proyek dan Judul Dokumen (`Bach BWV 80 mov 1`):**
  * Ikon dokumen di sisi kiri teks menandakan format berkas proyek asli aplikasi, diikuti judul karya partitur yang sedang dibuka dan disunting.
  * **Pintasan Jalur Penyimpanan Berkas:** Pada komputer macOS, menahan tombol **`Cmd + Klik`** pada teks judul akan memunculkan daftar tarik-turun lokasi folder berkas di pengelola berkas sistem. Pada Windows, mengarahkan kursor tetikus ke tab judul dokumen akan menampilkan jalur lengkap direktori penyimpanannya.

### 2. Adaptasi Antarmuka pada Ponsel, Tablet, Mac, dan Windows (Tegak vs Mendatar)

| Jenis Perangkat | Orientasi **Mendatar** (*Landscape*) | Orientasi **Tegak** (*Portrait*) | Mekanisme Kendali dan Navigasi Utama |
| :--- | :--- | :--- | :--- |
| **Komputer Meja & Laptop** *(macOS & Windows)* | Menampilkan **pita menu penuh (11 tab)** di bagian atas, kanvas lembar partitur di tengah, serta panel bantu melayang (*Papan Tombol Notasi, Inspektur Properti, Peta Mini, Kendali Putar*) yang dapat disematkan di tepi layar. | Pita menu atas memadatkan label teks menjadi ikon kelompok; sangat efektif untuk meninjau proporsi satu halaman cetak secara utuh dari atas ke bawah sebelum dicetak. | **Papan Ketik + Tetikus:** Memasukkan huruf nada (`A–G`) dipadukan dengan tombol angka *Numpad* untuk memilih nilai ketukan. Padanan tombol pintas: **`Cmd` (Mac) = `Ctrl` (Windows)** serta **`Option` (Mac) = `Alt` (Windows)**. |
| **Komputer Tablet** *(iPadOS & Tablet Android)* | Menampilkan pita menu penuh di bagian atas menyerupai versi komputer meja; panel **Papan Tombol Notasi** mengambang di sudut kanan bawah agar mudah dijangkau ibu jari. | Pita menu berubah menjadi **bilah geser mendatar** di bagian atas layar; panel **Papan Tombol Notasi** menempel rapi di sisi bawah layar. | **Layar Sentuh + Pena Digital:** Gerakan mencubit layar untuk memperbesar atau memperkecil tampilan, geser dua jari untuk menggulir kanvas. Pena digital mendukung pengenalan tulisan tangan langsung yang otomatis diubah menjadi simbol notasi cetak. |
| **Ponsel Pintar** *(iPhone & Android)* | Kanvas otomatis beralih ke mode **Tampilan Memanjang Tanpa Putus** ke arah samping; panel **Papan Tombol Notasi** berpindah ke sisi kanan layar. | Pita menu diringkas ke dalam **Tombol Menu Utama (≡)** dan **Pencarian Perintah Cepat (🔍)** di bilah atas; **Papan Tombol Notasi** tertanam permanen di bawah menyerupai papan ketik ponsel. | **Gestur Jari:** Ketuk langsung garis atau spasi paranada untuk menempatkan nada; usap panel **Papan Tombol Notasi** ke kiri atau kanan untuk berpindah antar-6 halaman tombol simbol. |

---

## Bagian II: Bedah Mendalam 11 Tab Pita Menu Utama Beserta Cara Kerjanya

Seluruh penamaan tab utama dan kelompok alat di dalamnya disusun dalam bahasa Indonesia untuk memudahkan pemahaman fungsi setiap fitur secara langsung:

### 1. Tab `Berkas` (Manajemen Proyek, Sinkronisasi Awan, dan Ekspor)
Mengklik tab ini membuka layar penuh pusat pengelolaan dokumen yang membagi daftar navigasi di sisi kiri serta pratinjau dan pengaturan di sisi kanan. Pada perangkat ponsel dan tablet, menu ini terhubung langsung dengan penyimpanan awan (*Cloud Storage* seperti iCloud Drive, Google Drive, atau Dropbox) sehingga pekerjaan dapat dilanjutkan secara bergantian antar-perangkat.
* **Buat Proyek Baru (`Cmd + N` / `Ctrl + N`):** Memulai lembar partitur baru dari galeri kertas templat (ansambel kamar, paduan suara, orkestra penuh, instrumen solo, hingga lembaran kertas musik kosong).
* **Buka Dokumen (`Cmd + O` / `Ctrl + O`):** Membuka berkas proyek asli sekaligus mengonversi langsung berkas standar pertukaran data musik seperti MIDI dan MusicXML.
* **Simpan (`Cmd + S` / `Ctrl + S`) & Simpan Sebagai (`Shift + Cmd + S` / `Ctrl + Shift + S`):** Menyimpan perubahan proyek dilengkapi sistem pencadangan otomatis berkala ke dalam folder cadangan proyek.
* **Impor Data, Ekspor Dokumen, Cetak (`Cmd/Ctrl + P`), & Pengaturan Sistem (`Cmd/Ctrl + ,`):** Dibahas secara terperinci pada **Bagian V dan VI**.

### 2. Tab `Beranda` (Operasi Inti, Pemilihan Objek, dan Pengaturan Instrumen)
* **Papan Klip & Seleksi Objek:**
  * `Potong / Salin / Tempel` (`Cmd/Ctrl + X, C, V`) serta `Simpan Gagasan Musikal` (`Shift + I` — menyimpan potongan melodi ke bank ide untuk digunakan kembali di bagian lain).
  * *Seleksi Menyeluruh Sistem:* Klik area kosong pada birama pertama lalu tekan **`Shift + Klik`** (komputer) atau **tarik tuas seleksi biru** (layar sentuh) untuk menandai seluruh instrumen dari atas ke bawah dalam rentang birama tertentu.
  * `Penyaring Seleksi` (`Shift + Cmd + F` / `Ctrl + Shift + F`): Menyaring elemen spesifik di dalam area yang sedang diblok (misalnya hanya memilih teks lirik saja, tanda dinamika saja, atau nada paling atas/bawah dalam susunan akor).
* **Pengelolaan Instrumen:**
  * `Tambah atau Hapus Instrumen` (`I`): Menambah, menghapus, atau mengubah urutan susunan paranada alat musik pada skor.
  * `Pergantian Instrumen` (`Shift + Cmd + I` / `Ctrl + Shift + I`): Mengganti alat musik di tengah lagu pada satu paranada yang sama (contoh: pemain Suling berpindah memainkan Pikolo).
  * `Tampilan Skor Transposisi` (`Shift + Cmd + T` / `Ctrl + Shift + T`): Beralih seketika antara tampilan nada bunyi asli (*Concert Pitch/C*) dan nada baca khusus instrumen transposisi (seperti Terompet Bb atau Saksofon Alto Eb).
* **Pengelolaan Birama:** Menambah birama baru di akhir lagu (`Cmd/Ctrl + B`), menyisipkan birama di tengah (`Option + Cmd + B` / `Ctrl + Alt + B`), memecah satu birama menjadi dua bagian, menggabungkan dua birama, atau menghapus birama beserta seluruh isinya (`Cmd/Ctrl + Backspace`).
* **Penyuntingan Harmoni & Aransemen:**
  * `Transposisi Nada` (`Shift + T`): Menaikkan atau menurunkan ketinggian nada berdasarkan interval tertentu maupun mengubah nada dasar karya.
  * `Aransemen Otomatis` (`Shift + Cmd + V` / `Ctrl + Shift + V`): Mendistribusikan ulang blok melodi dan harmoni ke formasi instrumen berbeda secara otomatis menyesuaikan batas wilayah nada masing-masing alat musik.
  * `Pecah Suara & Ringkas Skor`: Memecah akor menjadi beberapa paranada instrumen terpisah atau meringkas banyak paranada orkestra menjadi reduksi dua tangan piano.
* **Pengaya Otomatis:** Menjalankan skrip pemrosesan otomatis untuk berbagai tugas teknis (menampilkan nama nada di atas kepala not, memeriksa keselarasan harmoni paralel, memperbaiki ejaan nada enharmonik, hingga konversi massal satu folder ke PDF).

### 3. Tab `Input Nada` (Penulisan Notasi, Ritme, dan Polifoni)
* **Mode Penulisan:** `Mulai Input Not` (`N` — mengaktifkan garis kursor vertikal biru), `Perekaman Langsung` (`Shift + Cmd + F` / `Ctrl + Shift + F` — merekam permainan secara waktu nyata dari papan ketik MIDI mengikuti ketukan metronom), dan `Ubah Tinggi Nada Saja` (mengganti posisi nada tanpa merusak nilai ritme yang sudah tertulis).
* **Lapisan Suara Polifonik (`Option + 1..4` / `Alt + 1..4`):** Menulis hingga empat jalur melodi mandiri dalam satu paranada yang sama (*Suara 1* berwarna biru dengan tangkai menghadap ke atas, *Suara 2* berwarna hijau dengan tangkai menghadap ke bawah). Fitur `Tukar Posisi Suara` (`Shift + V`) berfungsi membalik posisi antara jalur melodi atas dan bawah.
* **Transformasi Ritme & Melodi:** `Balik Arah Tangkai/Lengkungan` (`X`), `Gandakan / Bagi Dua Nilai Ketukan` (augmentasi dan diminusi ritme), `Pembalikan Mundur` (membalik urutan melodi dari belakang ke depan), serta `Pembalikan Cermin` (membalik arah interval naik menjadi turun).
* **Kelompok Ketukan Khusus & Interval:** Membuat pembagian ritme tidak beraturan seperti triol atau kuintol (`Cmd/Ctrl + 2..9`), serta menambahkan nada harmoni di atas (`1–9`) atau di bawah (`Shift + 1–9`) not yang sedang dipilih.

### 4. Tab `Notasi` (Simbol dan Tanda Baca Musikal)
* **Elemen Dasar Paranada:** `Tanda Kunci` (`Q` — Kunci G/Treble, Kunci F/Bass, Kunci C/Alto, Tenor, Perkusi, Tablatur), `Tanda Mula` (`K` — jumlah tanda kres `#` atau mol `b`), dan `Tanda Birama` (`T` — `4/4`, `3/4`, `6/8`, irama ganjil seperti `5/8` atau `7/8`, serta pengaturan birama gantung di awal lagu).
* **Garis Ekspresi (`L`):** Garis legato (`S`), pembesar suara bertahap (`H`), pengecil suara bertahap (`Shift + H`), garis pemindah oktaf (`8va/8vb`), tanda getar (*trill*), luncuran nada (*glissando*), garis pedal piano, serta tanda pengulangan kamar 1 dan 2. Menekan **`Spasi`** (atau menarik ujung pegangan biru di layar sentuh) akan memanjangkan garis mengikuti not berikutnya.
* **Simbol Khusus (`Z`):** Tanda berhenti (*fermata*), tanda ambil napas (*caesura*), tanda rujukan pengulangan (*Segno* dan *Coda*), simbol teknik gesek dawai (*arco, pizzicato, dorong/tarik penggesek*), dan simbol perkusi.
* **Garis Birama & Bentuk Kepala Not:** Mengubah jenis garis pembatas birama (*Garis Ganda, Garis Penutup Akhir, Tanda Ulang Titik Dua, atau Garis Tak Terlihat*) serta mengganti bentuk kepala not (bentuk silang `x` untuk simbal/perkusi, bentuk wajik untuk nada harmonik, atau not tanpa tangkai).

### 5. Tab `Teks` (Tipografi Partitur, Lirik, Simbol Akor, dan Penomoran)
* **Gaya Tipografi Baku:** `Judul Karya`, `Subjudul`, `Nama Komposer`, `Penulis Lirik`, `Penunjuk Tempo` (`Option + Cmd + T` / `Ctrl + Alt + T`), `Teks Ekspresi & Dinamika` (`Cmd/Ctrl + E` untuk tanda seperti *mf, cresc., dolce*), serta `Instruksi Teknik` (`Cmd/Ctrl + T`).
* **Format Huruf:** Mengatur jenis huruf teks dan huruf simbol musik, ukuran poin, cetak tebal atau miring, serta perataan paragraf.
* **Penulisan Lirik (`Cmd/Ctrl + L`):** Mendukung hingga lima baris syair bertumpuk untuk lagu berbanyak bait atau terjemahan, dilengkapi fitur impor langsung dari berkas teks biasa.
* **Simbol Akor (`Cmd/Ctrl + K`):** Penulisan nama akor secara otomatis yang langsung diformat sesuai standar tipografi musik beserta diagram penjarian gitar.
* **Penomoran:** Mengatur kemunculan nomor birama secara berkala dan menyisipkan tanda huruf bagian latihan dalam kotak (`Cmd/Ctrl + R` — seperti `[A]`, `[B]`, `[C]`).

### 6. Tab `Putar` (Simulasi Audio dan Konsol Pencampur Suara)
* **Kendali Pemutaran:** `Putar/Hentikan` (`Spacebar`), `Putar Ulang dari Titik Awal` (`Option + Spacebar` / `Ctrl + Spacebar`), `Pindahkan Garis Putar ke Seleksi` (`Y`), serta `Tempo Langsung` (merekam perubahan kecepatan tempo secara alami melalui ketukan tombol papan ketik menyerupai aba-aba dirigen).
* **Konfigurasi Mesin Suara:** Memilih pustaka instrumen virtual berkualitas tinggi maupun pengaya instrumen eksternal.
* **Pencampur Audio (`M`):** Mengatur tingkat volume tiap instrumen, keseimbangan suara kiri-kanan (*panning*), tombol **`S` (Solo)**, **`M` (Bisukan)**, dan efek gema ruangan (*Reverb*).
* **Interpretasi & Sinkronisasi Video:** Mengatur karakter permainan dari kaku mekanis hingga ekspresif alami, mengatur kelenturan tempo (*rubato*), kamus penerjemah istilah musik ke perintah audio, serta menyisipkan berkas video (`Option + Cmd + V` / `Ctrl + Alt + V`) untuk kebutuhan penataan musik film.

### 7. Tab `Tata Letak` (Pengaturan Halaman dan Penghindar Tabrakan Objek)
* **Pengaturan Dokumen (`Cmd/Ctrl + D`), Jarak Paranada, Pemisah Baris/Halaman, Tata Letak Magnetis, & Sembunyikan Baris Kosong:** Dibahas secara terperinci pada **Bagian III**.

### 8. Tab `Tampilan Estetika` (Standar Ukiran Musik dan Desain Visual)
* **Templat Gaya Visual:** Mengekspor dan mengimpor seluruh spesifikasi desain visual (jenis huruf, ketebalan garis, gaya tanda ulang, posisi simbol) ke dalam berkas templat terpisah agar seragam di seluruh proyek.
* **Desain & Posisi:** `Atur Ulang Posisi` (`Shift + Cmd + P` / `Ctrl + Shift + P`), `Atur Ulang Desain` (`Shift + Cmd + D` / `Ctrl + Shift + D`), dan `Sejajarkan Sebaris` (`Shift + Cmd + R` / `Ctrl + Shift + R` — meluruskan deretan tanda dinamika atau simbol akor agar rata secara mendatar).
* **Aturan Ukiran Musik (`Shift + Cmd + E` / `Ctrl + Shift + E`):** Pengaturan presisi mikroskopis untuk ketebalan garis paranada, kemiringan garis bendera not, kelengkungan busur ikat, dan gaya penulisan kelompok ritme.

### 9. Tab `Bagian Instrumen` (Sinkronisasi Skor Induk dan Lembar Pemain)
* **Pengelolaan Lembar Bagian (`W`):** Beralih cepat antara tampilan skor penuh konduktor dan partitur individu masing-masing pemain. Setiap perubahan nada atau ritme otomatis saling memperbarui secara waktu nyata, namun pergeseran tata letak halaman di dalam lembar pemain tidak akan merusak kerapian skor penuh.
* **Tanda Diam Panjang (`Shift + Cmd + M` / `Ctrl + Shift + M`):** Menggabungkan beberapa birama kosong berturut-turut menjadi satu blok tanda diam bernomor khusus pada lembar partitur pemain.
* **Salin Tata Letak Bagian:** Menyalin pengaturan pemisahan halaman dan jarak baris dari satu instrumen ke seluruh instrumen lainnya sekaligus.

### 10. Tab `Tinjauan` (Pemeriksaan Kualitas dan Kolaborasi)
* **Catatan Komentar (`Shift + Option + C` / `Shift + Alt + C`):** Menempelkan kotak catatan revisi berwarna pada bagian notasi tertentu tanpa ikut tercetak pada keluaran akhir.
* **Riwayat Versi & Pembandingan:** Menyimpan rekaman versi revisi di dalam satu berkas proyek yang sama dan membandingkan perbedaan antar-versi dengan penanda warna otomatis.
* **Pemeriksaan Teknis Otomatis:** `Periksa Nada di Luar Jangkauan` (menandai not dengan warna merah apabila terlalu tinggi atau rendah bagi kemampuan fisik instrumen terkait) dan `Soroti Birama Tidak Lengkap` (menandai birama yang kelebihan atau kekurangan jumlah ketukan).

### 11. Tab `Tampilan Layar` (Navigasi Ruang Kerja dan Panel Bantu)
* **Mode Tampilan Dokumen:** `Tampilan Memanjang` (`Shift + P` — kanvas lurus ke samping tanpa batas halaman untuk mempercepat penulisan) dan `Tampilan Halaman Cetak`.
* **Elemen Tak Terlihat:** Menampilkan batas margin kertas, tanda pemisah baris atau halaman, dan objek yang disembunyikan.
* **Panel Alat Bantu:**
  * **Papan Tombol Notasi (`Option + Cmd + K` / `Ctrl + Alt + K`):** Panel kendali utama yang terbagi ke dalam **6 halaman tombol**:
    1. *Notasi Umum:* Nilai ketukan (not penuh hingga sepertigapuluhdua), tanda diam, titik perpanjangan nilai, dan tanda kromatik dasar (`#`, `b`, `♮`).
    2. *Notasi Lanjutan:* Nilai not sangat kecil (seperenampuluhempat) dan titik ganda.
    3. *Bendera Not & Getaran:* Mengatur penyambungan atau pemisahan bendera not serta garis getar (*tremolo*).
    4. *Artikulasi:* Tanda *staccato, tenuto, aksen, marcato*, dan *fermata*.
    5. *Kromatik Tambahan:* Tanda seperempat nada (*microtonal*) dan kres/mol ganda.
    6. *Artikulasi Jazz:* Simbol luncuran dan efek tiup khas aransemen jazz maupun pop.
  * **Inspektur Properti (`Shift + Cmd + I` / `Ctrl + Shift + I`):** Mengatur koordinat X/Y, skala ukuran, dan parameter rinci dari setiap objek yang sedang dipilih.
  * **Peta Mini (`Option + Cmd + N` / `Ctrl + Alt + N`):** Jendela navigasi cepat untuk melompat antar-halaman pada skor berukuran besar.
  * **Panel Kendali Putar (`Option + Cmd + T` / `Ctrl + Alt + T`):** Panel ringkas untuk memutar audio dan memantau penunjuk waktu ketukan maupun detik.

---

## Bagian III: Pengaturan Kertas dan Tata Letak Halaman (*Sheet & Page Setup*)

Pengaturan fisik lembaran kerja dikendalikan melalui **`Tata Letak -> Pengaturan Dokumen` (`Cmd + D` / `Ctrl + D`)**:

1. **Ukuran Kertas dan Orientasi Cetak:**
   * Memilih standar ukuran kertas (**A4, Letter, A3, B4, Octavo**) dan posisi kertas (**Tegak** atau **Mendatar**).
   * **Ukuran Tinggi Paranada:** Menentukan tinggi fisik garis paranada dalam satuan milimeter (misalnya `7.0 mm` untuk partitur solo atau buku pembelajaran, dan `5.0 mm` untuk skor orkestra besar). Mengubah angka ini otomatis menskalakan seluruh simbol notasi secara proporsional.
2. **Margin Kertas dan Indentasi Baris Pertama:**
   * Mengatur batas putih atas, bawah, kiri, dan kanan kertas. Margin atas halaman pertama umumnya diatur lebih lebar untuk memberi ruang bagi judul karya dan nama pencipta.
   * Mengatur indentasi kiri pada baris pertama halaman satu agar nama lengkap instrumen dapat tertulis jelas tanpa terpotong.
3. **Pengaturan Kerapatan Baris dan Perpindahan Halaman:**
   * **Pemisah Baris (`Return/Enter`):** Klik garis birama mana saja lalu tekan `Return/Enter` untuk memaksa birama berikutnya turun ke baris baru.
   * **Pemisah Halaman (`Cmd + Return` / `Ctrl + Enter`):** Memaksa birama berikutnya melompat ke halaman baru (ideal diletakkan saat pemain memiliki jeda diam untuk membalik kertas).
   * **Pemisah Baris Otomatis:** Mengunci jumlah birama tetap dalam setiap baris (misalnya selalu 4 birama per baris untuk partitur lagu populer atau jazz).
   * **Optimasi Jarak Paranada (`Shift + Cmd + M` / `Ctrl + Shift + M`):** Merenggangkan jarak vertikal antar-instrumen secara otomatis apabila baris lirik atau nada tinggi hampir saling bertabrakan.
   * **Sembunyikan Paranada Kosong (`Shift + Cmd + H` / `Ctrl + Shift + H`):** Menyembunyikan baris instrumen yang hanya berisi tanda diam penuh dalam satu sistem (standar penulisan skor orkestra).

---

## Bagian IV: Teknik Penulisan Notasi, Lirik, Akor, dan Ekspresi

1. **Tiga Metode Input Notasi (*Papan Ketik, Layar Sentuh, dan MIDI Langsung*):**
   * **Papan Ketik & Numpad:** Tekan `N` → pilih nilai ketukan pada panel papan tombol (angka Numpad `4` = seperempat, `3` = seperdelapan, `0` = tanda diam) → ketik huruf nada `A–G`. Tekan `Cmd/Ctrl + Panah Atas/Bawah` untuk memindahkan oktaf secara instan, serta Numpad `7` (`#`), `8` (`b`), atau `9` (`♮`) untuk tanda kromatik.
   * **Ponsel & Tablet:** Pilih nilai ketukan pada panel bawah atau samping → ketuk langsung garis atau spasi paranada (geser jari naik atau turun sebelum melepas sentuhan untuk ketepatan nada), atau tulis langsung menggunakan pena digital.
   * **Perekaman MIDI Langsung (`Shift + Cmd + F` / `Ctrl + Shift + F`):** Memainkan melodi lewat papan ketik MIDI mengikuti ketukan metronom untuk dikonversi langsung menjadi notasi.
2. **Penulisan Polifoni (*Suara 1–4*) dalam Satu Paranada:**
   * Gunakan `Option + 1` / `Alt + 1` (*Suara 1*, tangkai menghadap ke atas) dan `Option + 2` / `Alt + 2` (*Suara 2*, tangkai menghadap ke bawah) untuk menuliskan dua melodi berbeda secara bersamaan dalam satu paranada (seperti suara Sopran dan Alto). Tanda diam *Suara 2* yang tidak diperlukan dapat disembunyikan dengan pintasan `Shift + Cmd + H` / `Ctrl + Shift + H`.
3. **Penulisan Lirik (`Cmd/Ctrl + L`), Simbol Akor (`Cmd/Ctrl + K`), dan Ekspresi:**
   * **Lirik:** Ketik suku kata pertama → tekan **`Spasi`** untuk melompat ke not berikutnya, atau tekan tanda hubung **`-`** untuk memisahkan suku kata dalam satu kata yang sama (`ba - ha - gia`). Tekan `Spasi` melewati beberapa not untuk membuat garis perpanjangan nada (*melisma*). Gunakan `Option + Cmd + L` / `Ctrl + Alt + L` untuk menulis baris bait kedua.
   * **Simbol Akor:** Klik di atas ketukan birama → ketik nama akor seperti `Dm9`, `G13`, atau `Cmaj7/E` → tekan `Spasi` atau `Tab` untuk berpindah cepat ke ketukan maupun birama berikutnya.
   * **Dinamika & Garis Ekspresi:** Tekan `Cmd/Ctrl + E` lalu tahan `Cmd/Ctrl` sambil mengetik huruf `p, m, f, s, z` untuk menghasilkan huruf miring tebal khas dinamika musik (*pp, mf, ff, sfz*). Blok beberapa not lalu tekan `S` (*Garis Legato*), `H` (*Crescendo*), atau `Shift + H` (*Decrescendo*).

---

## Bagian V: Bedah Mendalam Pengelolaan Dokumen PDF (Ekspor, Cetak Buklet, dan Impor PDF)

### 1. Ekspor PDF Langsung (`Berkas -> Ekspor -> PDF`)
Fitur ekspor PDF bawaan menghasilkan dokumen berbasis vektor murni sehingga garis paranada, kepala not, dan tipografi tetap tajam 100% saat diperbesar tanpa batas:
* **Empat Pilihan Struktur Keluaran:**
  1. **Skor Penuh Saja:** Hanya mengekspor partitur induk konduktor.
  2. **Skor dan Semua Bagian dalam Satu Berkas:** Menggabungkan skor penuh di halaman-halaman awal diikuti seluruh partitur individu pemain dalam satu dokumen PDF induk.
  3. **Skor dan Semua Bagian dalam Berkas Terpisah:** Menghasilkan berkas PDF terpisah secara otomatis untuk skor penuh dan setiap alat musik dengan pola penamaan terstruktur (misalnya: `Bach BWV 80 mov 1 - Skor Penuh.pdf`, `Bach BWV 80 mov 1 - Biola I.pdf`).
  4. **Lembar Bagian Pemain Saja:** Hanya mengekspor lembar partitur masing-masing instrumen tanpa skor konduktor.
* **Opsi Tampilan dan Konversi Massal:**
  * **Sertakan Objek Berwarna:** Jika diaktifkan, penanda warna suara atau warna objek khusus akan ikut tercetak; jika dinonaktifkan, seluruh partitur otomatis dikonversi menjadi hitam-putih pekat siap cetak.
  * **Pola Penamaan Otomatis:** Mengatur format nama berkas keluaran menggunakan variabel otomatis seperti `%Title%`, `%PartName%`, dan `%Date%`.
  * **Ekspor Massal Satu Folder (`Beranda -> Pengaya Otomatis -> Pemrosesan Massal -> Ekspor Folder ke PDF`):** Mengonversi puluhan berkas proyek partitur di dalam satu folder menjadi dokumen PDF secara serentak dalam sekali perintah.

### 2. Pencetakan PDF Lanjutan dan Format Buku Lipat (`Berkas -> Cetak` / `Cmd + P` / `Ctrl + P`)
Untuk kebutuhan cetak khusus yang tidak tersedia pada menu ekspor standar, gunakan dialog **Cetak** lalu pilih pencetak virtual PDF sistem (*Simpan sebagai PDF* pada macOS atau *Microsoft Print to PDF* pada Windows):
* **Sertakan Elemen Tampilan Layar:** Mengizinkan pencetakan penanda bantu seperti stabilo sorotan kuning, kotak catatan komentar revisi, atau penanda pemisah baris ke dalam berkas PDF untuk keperluan koreksi maupun bahan ajar.
* **Pencetakan Buklet (*2 Halaman per Lembar*):** Mengatur pencetakan dua halaman partitur berdampingan dalam satu lembar kertas berukuran ganda (misalnya dua halaman A4 dalam satu lembar A3) dengan urutan halaman lipat buku otomatis.

### 3. Impor Dokumen PDF menjadi Notasi yang Dapat Diedit (`Berkas -> Impor` / Modul Pemindai Optik)
Berkas PDF standar merupakan dokumen tata letak statis sehingga tidak dapat langsung dibuka seperti berkas pertukaran data musik, melainkan diproses melalui modul pemindai optik musik terintegrasi:
1. Buka menu **`Berkas -> Buat Proyek Baru -> Impor`** (atau jalankan modul pemindai optik musik) → pilih **`Buka Berkas PDF`**.
2. Tentukan resolusi pemindaian (disarankan **300 DPI** untuk dokumen cetak bersih atau **600 DPI** untuk partitur berukuran kecil) serta pilih nomor halaman yang hendak dipindai.
3. **Pemeriksaan Ketukan Otomatis:** Layar pemindai menampilkan gambar PDF asli di panel atas dan hasil pembacaan notasinya di panel bawah. Birama yang kelebihan atau kekurangan ketukan akan ditandai garis merah agar dapat dikoreksi terlebih dahulu.
4. Klik tombol **`Kirim ke Editor Partitur`**; seluruh notasi otomatis terbuka di kanvas utama sebagai proyek partitur penuh yang dapat disunting, diubah nadanya, maupun diputar audionya.

---

## Bagian VI: Mekanisme Impor dan Ekspor Non-PDF (`Audio, Grafik, MIDI, dan MusicXML`)

### 1. Mekanisme Impor Data (`Berkas -> Impor`)
* **Format Pertukaran Notasi (`MusicXML` — `.xml` / `.mxl`):** Format paling presisi untuk memindahkan partitur antar-perangkat lunak notasi musik yang berbeda. Dilengkapi fitur **Pemetaan Instrumen Otomatis** serta opsi untuk mempertahankan tata letak halaman asli atau menghitung ulang kerapatan tata letak secara otomatis.
* **Format Data Sekuenser (`MIDI` — `.mid` / `.midi`):** Mengubah rekaman lagu dari studio produksi audio digital menjadi partitur cetak. Dilengkapi pengaturan **Kuantisasi Ritme** (membulatkan nilai ketukan terkecil seperti `1/16` agar permainan manusia yang sedikit bergeser dari tempo tetap terbaca rapi), **Titik Pemisah Paranada Piano** (memisahkan otomatis tangan kanan dan tangan kiri pada nada tengah `C4`), serta **Penyederhanaan Notasi**.
* **Pemindaian Audio Mikrofon:** Merekam nyanyian atau permainan instrumen tunggal melalui mikrofon dan mengonversinya secara langsung menjadi not balok.

### 2. Mekanisme Ekspor Lainnya (`Berkas -> Ekspor`)
* **Berkas Audio (`WAV` & `MP3`):** Merender simulasi permainan instrumen virtual menjadi berkas audio stereo. Format **WAV** menyediakan kualitas master tanpa kompresi (**16-bit / 24-bit** pada *sample rate* **44.1 kHz – 96 kHz**) untuk kebutuhan produksi studio atau video, sedangkan **MP3** (`128–320 kbps`) ideal untuk dibagikan sebagai panduan latihan.
* **Grafik Resolusi Tinggi & Potongan Bahan Ajar (`Grafik` & `Seleksi Grafik`):** Mengekspor halaman ke gambar vektor (**SVG, EPS** — tetap tajam tanpa pecah saat diperbesar) atau gambar piksel (**PNG, TIFF** hingga **1200 DPI**) dengan latar belakang transparan. Untuk mengambil potongan 2–4 birama saja ke dalam pengolah kata atau presentasi, gunakan alat **`Seleksi Grafik` (`Option + G` / `Alt + G`)** → tarik kotak mengelilingi birama yang diinginkan → salin dan tempelkan (`Cmd/Ctrl + C` lalu `Cmd/Ctrl + V`).
* **Format MIDI (`.mid`), MusicXML (`.mxl`), & Kompatibilitas Versi Terdahulu:** Mengekspor data mentah untuk diolah kembali di perangkat lunak produksi audio, kolaborasi lintas aplikasi notasi, atau menyimpan proyek dalam format versi lawas agar tetap dapat dibuka pada perangkat lunak versi sebelumnya.
