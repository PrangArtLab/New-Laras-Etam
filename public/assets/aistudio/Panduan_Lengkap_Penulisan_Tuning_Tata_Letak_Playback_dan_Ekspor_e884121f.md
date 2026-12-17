# Panduan Komprehensif dan Mendalam: Cara Menulis Partitur di Lembar Kerja (*Sheet*), Pengaturan Laras Nada (*Tuning/Pitch System*), Sistem Tata Letak (*Layout Engine*), Mekanisme Pemutaran Audio (*Playback*), serta Karakteristik Hasil Ekspor PDF dan PNG

Dokumen ini membedah secara utuh dan terperinci **seluruh alur kerja praktis dan arsitektur teknis pada sistem penulisan partitur musik digital**—mencakup anatomi ruang kerja lintas perangkat (**Ponsel Pintar, Komputer Tablet, macOS, dan Windows** dalam orientasi **Tegak maupun Mendatar**), cara kerja ke-11 tab pita menu utama berbahasa Indonesia, panduan langkah demi langkah menulis partitur langsung di atas lembar kerja (*Sheet*), sistem pengaturan laras/frekuensi nada dan instrumen transposisi, mesin tata letak otomatis (*Layout Engine*), arsitektur pemutaran audio (*Playback*), hingga analisis mendalam mengenai **perbedaan wujud, ketajaman, dan karakteristik teknis hasil ekspor PDF maupun PNG**.

---

## Bagian I: Anatomi Ruang Kerja dan Pengoperasian Lintas Perangkat

### 1. Struktur Bilah Judul Atas (*Title Bar*)
* **Tombol Kendali Jendela Aplikasi:**
  * **Lingkungan macOS:** Tiga tombol bulat di pojok kiri atas — **Merah** (`Cmd + W` menutup berkas proyek aktif tanpa mematikan aplikasi), **Kuning** (`Cmd + M` memperkecil jendela ke dok), dan **Hijau** (`Ctrl + Cmd + F` memperluas ruang kerja menjadi layar penuh).
  * **Lingkungan Windows:** Tiga ikon di pojok kanan atas — `_` (Perkecil), `□` (Perbesar/Pulihkan), dan `✕` (`Alt + F4` menutup program).
  * **Lingkungan Ponsel dan Tablet (iOS dan Android):** Digantikan oleh tombol navigasi **`<` (Kembali ke Galeri Proyek)** di sudut kiri atas layar.
* **Ikon Proyek dan Judul Dokumen (`Bach BWV 80 mov 1`):**
  * Menampilkan ikon proyek asli di sisi kiri dan nama karya yang sedang disunting. Menahan **`Cmd + Klik`** pada judul (macOS) atau mengarahkan kursor ke tab judul (Windows) akan menampilkan jalur direktori lengkap tempat berkas disimpan.

### 2. Penyesuaian Interaksi di Ponsel, Tablet, macOS, dan Windows (Tegak vs Mendatar)

| Jenis Perangkat | Orientasi **Mendatar** (*Landscape*) | Orientasi **Tegak** (*Portrait*) | Mekanisme Kendali & Navigasi Utama |
| :--- | :--- | :--- | :--- |
| **Komputer Meja & Laptop** *(macOS & Windows)* | Menampilkan **pita menu penuh (11 tab)** di atas, kanvas skor di tengah, serta panel melayang (*Papan Tombol Notasi, Inspektur Properti, Peta Mini, Kendali Putar*) di sisi layar. | Pita menu memadatkan label menjadi ikon kelompok; ideal untuk mengevaluasi proporsi satu halaman cetak utuh secara vertikal sebelum dicetak. | **Papan Ketik + Tetikus:** Input huruf nada (`A–G`) dipadukan tombol angka *Numpad* untuk nilai ketukan. Padanan pintasan: **`Cmd` (Mac) = `Ctrl` (Windows)** serta **`Option` (Mac) = `Alt` (Windows)**. |
| **Komputer Tablet** *(iPadOS & Tablet Android)* | Menampilkan pita menu penuh di atas menyerupai komputer meja; panel **Papan Tombol Notasi** mengambang di sudut kanan bawah agar mudah dijangkau ibu jari. | Pita menu berubah menjadi **bilah geser mendatar** di bagian atas; panel **Papan Tombol Notasi** tertanam rapi di sisi bawah layar. | **Layar Sentuh + Pena Digital:** Cubit layar untuk *zoom*, geser dua jari untuk menggulir kanvas. Pena digital mendukung pengenalan tulisan tangan langsung yang otomatis diubah menjadi simbol notasi cetak. |
| **Ponsel Pintar** *(iPhone & Android)* | Kanvas otomatis masuk ke mode **Tampilan Memanjang Tanpa Putus** ke arah samping; panel **Papan Tombol Notasi** berpindah ke sisi kanan layar. | Pita menu diringkas ke dalam **Tombol Menu Utama (≡)** dan **Pencarian Perintah Cepat (🔍)** di bilah atas; **Papan Tombol Notasi** tertanam permanen di bawah menyerupai papan ketik ponsel. | **Gestur Jari:** Ketuk langsung garis atau spasi paranada untuk menempatkan nada; usap panel **Papan Tombol Notasi** ke kiri atau kanan untuk berpindah antar-6 halaman tombol simbol. |

---

## Bagian II: Cara Menulis Partitur Secara Langsung di Atas Lembar Kerja (*Sheet*)

Proses penulisan partitur di atas kanvas digital dirancang menyerupai penulisan di atas kertas paranada fisik, namun dibantu oleh kecerdasan ritme otomatis agar jumlah ketukan dalam setiap birama selalu akurat.

### 1. Tahap Persiapan Lembar Kerja Awal
1. **Memilih Susunan Instrumen (`Berkas -> Buat Proyek Baru`):** Pilih kertas kosong atau templat ansambel (misal: *Piano Solo*, *Paduan Suara SATB*, *Kuartet Gesek*, atau *Orkestra*). Sistem otomatis menyiapkan garis paranada, tanda kunci (*Clef*), dan pengelompokan kurung kurawal (*Brace/Bracket*) di tepi kiri.
2. **Menentukan Identitas Musikal Awal (`Tab Notasi`):**
   * Tekan **`Q`** untuk memasang atau mengganti **Tanda Kunci** (Treble, Bass, Alto, Tenor, Perkusi).
   * Tekan **`K`** untuk memilih **Tanda Mula / Tangga Nada** (jumlah kres `#` atau mol `b`).
   * Tekan **`T`** untuk menentukan **Tanda Birama** (`4/4`, `3/4`, `6/8`, `5/4`, atau *Pickup Bar* / birama gantung di ketukan awal).
   * Tekan **`Option + Cmd + T` (Mac) / `Ctrl + Alt + T` (Win)** untuk menuliskan **Penunjuk Tempo** di atas birama pertama (misalnya `Andante q = 76`).

### 2. Tiga Cara Menulis Notasi di atas Paranada
* **Metode A: Input Papan Ketik & Numpad (*Step-Time* — Tercepat di Komputer)**
  1. Klik birama pertama tempat mulai menulis, lalu tekan tombol **`N`** hingga muncul garis kursor vertikal berwarna biru.
  2. Pilih nilai durasi ketukan pada **Papan Tombol Notasi** menggunakan angka *Numpad*:
     * `6` = Not penuh (4 ketuk) | `5` = Not setengah (2 ketuk) | `4` = Not seperempat (1 ketuk) | `3` = Not seperdelapan (1/2 ketuk) | `2` = Not seperenambelas (1/4 ketuk).
     * Tekan tanda titik (`.`) di *Numpad* untuk menambah titik perpanjangan nilai not (*dotted note*).
  3. Ketik huruf nada **`A`, `B`, `C`, `D`, `E`, `F`, atau `G`**. Sistem otomatis menempatkan kepala not pada garis/spasi terdekat, menentukan arah tangkai not secara otomatis, dan menggeser kursor ke ketukan berikutnya.
  4. **Mengatur Tinggi Oktaf & Kromatik:** Jika nada melompat ke oktaf yang salah, tekan **`Cmd/Ctrl + Panah Atas`** (naik 1 oktaf) atau **`Cmd/Ctrl + Panah Bawah`** (turun 1 oktaf). Untuk menambah tanda kromatik, tekan angka Numpad **`7` (Kres `#`)**, **`8` (Mol `b`)**, atau **`9` (Pugar `♮`)**.
  5. **Menulis Tanda Diam (*Rest*) & Akor:** Pilih nilai ketukan pada *Numpad* lalu tekan angka **`0`** untuk memasukkan tanda diam. Untuk menumpuk nada menjadi akor, tahan **`Shift + Huruf Nada`** atau tekan angka **`1–9`** di baris atas papan ketik untuk menambahkan interval di atas nada aktif.
* **Metode B: Ketukan Layar Sentuh & Pena Digital (*Mobile & Tablet*)**
  * Pilih nilai durasi ketukan pada panel bawah/samping → ketuk langsung garis atau spasi paranada pada layar. Tahan dan geser jari sedikit ke atas atau bawah sebelum melepas sentuhan untuk memindahkan posisi nada secara presisi sambil mendengarkan pratinjau bunyinya.
* **Metode C: Perekaman Permainan Langsung (`Shift + Cmd + F` / `Ctrl + Shift + F`)**
  * Hubungkan papan ketik MIDI eksternal, aktifkan mode perekaman langsung, dengarkan hitungan ketukan metronom, lalu mainkan melodi secara langsung; sistem otomatis mengonversi permainan menjadi not balok dan tanda diam.

### 3. Menulis Polifoni (Dua Suara dalam Satu Paranada), Lirik, Akor, dan Dinamika
* **Polifoni Multi-Suara (`Option + 1..4` / `Alt + 1..4`):** Untuk menulis suara Sopran dan Alto dalam satu paranada, tulis melodi atas menggunakan **Suara 1** (biru, tangkai ke atas), lalu beralih ke **Suara 2** (hijau, tangkai ke bawah) untuk menulis melodi bawah pada birama yang sama.
* **Menulis Lirik (`Cmd/Ctrl + L`):** Klik not pertama → ketik suku kata → tekan **`Spasi`** untuk melompat ke not berikutnya atau **`-`** untuk menyambung suku kata dalam satu kata (`me - nya - nyi`).
* **Menulis Simbol Akor (`Cmd/Ctrl + K`):** Klik di atas ketukan birama → ketik `Cmaj7`, `Am7`, atau `G/B` → tekan **`Spasi`** atau **`Tab`** untuk berpindah ke ketukan berikutnya.
* **Menulis Dinamika & Garis Ekspresi:** Blok sekelompok not lalu tekan **`S`** untuk membungkusnya dengan *Slur* (legato), **`H`** untuk *Crescendo*, atau **`Shift + H`** untuk *Decrescendo*. Tekan **`Cmd/Ctrl + E`** lalu tahan `Cmd/Ctrl` sambil mengetik `p, m, f` untuk menulis dinamika miring tebal (*pp, mf, ff*).

---

## Bagian III: Sistem Penyeteman Laras Nada (*Tuning/Pitch System*) dan Instrumen Transposisi

Dalam penulisan partitur digital, istilah "distem" (*tuning/pitch calibration*) di atas lembar kerja mencakup **tiga lapisan pengaturan laras dan frekuensi nada**:

### 1. Penyeteman Frekuensi Referensi Utama (*Master Tuning / A4 Calibration*)
* **Cara Kerja:** Secara baku, seluruh instrumen virtual pada lembar kerja disetem pada frekuensi standar internasional **`A4 = 440 Hz`**.
* **Cara Mengubah Laras Frekuensi:** Melalui menu **`Putar -> Konfigurasi Mesin Suara`** atau panel **`Pencampur Audio (M)` / Pengaturan Efek Instrumen Virtual**, pengguna dapat menggeser penyeteman nada referensi (misalnya menurunkan laras ke **`A4 = 415 Hz`** untuk musik Barok seperti karya *Bach BWV 80*, atau menaikkan ke **`A4 = 442 Hz / 444 Hz`** untuk standar orkestra simfoni modern). Seluruh instrumen dalam skor otomatis menyesuaikan tinggi nadanya secara serentak tanpa mengubah posisi not balok di kertas.

### 2. Penyeteman Sistem Tangga Nada & Laras Mikrotonal (*Temperament & Microtonal Tuning*)
* **Equal Temperament vs Historical Temperament:** Pada instrumen virtual tingkat lanjut, pengguna dapat mengganti sistem pembagian laras dari *12-Tone Equal Temperament* (modern) menjadi laras historis seperti *Werckmeister*, *Kirnberger*, atau *Meantone* agar akor pada musik klasik/barok terdengar lebih murni tanpa ketukan layangan (*beating*).
* **Penulisan & Penyeteman Nada Seperempat (*Quarter-Tone*):** Menggunakan halaman ke-5 pada **Papan Tombol Notasi**, pengguna dapat menyisipkan simbol seperempat kres atau seperempat mol. Mesin audio secara otomatis mengirimkan pesan *MIDI Pitch Bend* sebesar ±50 sen (*cents*) pada nada tersebut saat diputar.
* **Penyeteman Khusus Instrumen Dawai (*Scordatura* & Tablatur Gitar):** Pada pengaturan instrumen gitar, bas, atau biola (`Beranda -> Edit Instrumen`), pengguna dapat mengubah nada senar terbuka secara kustom (misalnya menyetem gitar menjadi *Drop D* `D-A-D-G-B-E` atau *Open G*). Angka fret pada paranada tablatur akan otomatis menyesuaikan diri dengan laras senar baru tersebut.

### 3. Penyeteman Tampilan Nada Tulis vs Nada Bunyi (*Transposing Score*)
* **Cara Kerja:** Instrumen seperti Terompet Bb, Klarinet Bb, French Horn F, atau Alto Saxophone Eb memiliki perbedaan antara nada yang tertulis di kertas dan nada asli yang berbunyi (*Concert Pitch*).
* **Pengoperasian (`Beranda -> Skor Transposisi` / `Shift + Cmd + T` / `Ctrl + Shift + T`):**
  * **Mode Nonaktif (*Concert Pitch*):** Semua instrumen ditampilkan dalam nada asli `C` (memudahkan komposer melihat harmoni vertikal secara langsung).
  * **Mode Aktif (*Transposing Score*):** Sistem otomatis menggeser posisi not balok dan tanda mula pada instrumen transposisi (misalnya Terompet Bb otomatis dinaikkan 1 nada penuh di atas kertas) agar pemain dapat membacanya sesuai laras instrumen fisik mereka.

---

## Bagian IV: Arsitektur Sistem Tata Letak (*Layout Engine*)

Sistem tata letak bekerja melalui **dua mesin utama** yang menjaga agar partitur terlihat seperti hasil ukiran penerbit profesional tanpa perlu menggeser objek satu per satu secara manual:

### 1. Mesin Tata Letak Magnetis (*Magnetic Layout Engine*)
* **Prinsip Kerja:** Setiap objek di atas kertas (kepala not, tangkai, bendera, *slur*, lirik, dinamika, tanda akor, dan nomor birama) memiliki "medan gaya pelindung" (*bounding box*) di sekelilingnya.
* **Pencegahan Tabrakan Waktu Nyata:** Begitu Anda menambahkan lirik panjang atau simbol tinggi di atas paranada, mesin ini langsung menghitung jarak aman dan mendorong objek di sekitarnya ke ruang kosong terdekat dalam hitungan milidetik.
* **Bayangan Posisi Asli:** Jika sebuah objek digeser otomatis oleh sistem, mengklik objek tersebut akan memperlihatkan bayangan abu-abu tipis di posisi aslinya. Menekan **`Shift + Cmd + P` (Mac) / `Ctrl + Shift + P` (Win)** akan mengembalikan objek tersebut ke titik standar.

### 2. Hierarki Tata Letak Halaman & Jarak Vertikal-Horizontal
1. **Pengaturan Fisik Kertas (`Tata Letak -> Pengaturan Dokumen` / `Cmd/Ctrl + D`):** Mengatur ukuran kertas (**A4, A3, B4, Letter**), orientasi (**Tegak/Mendatar**), margin kertas, serta **Ukuran Tinggi Paranada (*Staff Size*)** dalam milimeter. Mengubah *Staff Size* otomatis menskalakan seluruh ukuran not, kunci, dan jarak garis secara proporsional.
2. **Distribusi Horizontal (*Breaks & Justification*):**
   * Sistem secara otomatis merenggangkan atau merapatkan jarak antar-birama dalam satu baris agar baris pertama hingga baris terakhir selalu rata kiri dan rata kanan penuh dari margin ke margin (*Full Justification*).
   * Gunakan **`Return/Enter`** (*Pemisah Baris*) untuk memaksa birama turun ke baris baru, **`Cmd/Ctrl + Return`** (*Pemisah Halaman*) untuk berpindah halaman, atau **`Pemisah Baris Otomatis`** untuk mengunci jumlah birama tetap (misal 4 birama per baris).
3. **Distribusi Vertikal (`Optimasi Jarak Paranada` — `Shift + Cmd + M` / `Ctrl + Shift + M`):** Menghitung ulang jarak vertikal antar-instrumen berdasarkan kepadatan lirik dan tinggi rendahnya melodi pada tiap baris sistem, serta menyembunyikan baris instrumen yang diam penuh dalam satu sistem menggunakan **`Sembunyikan Paranada Kosong` (`Shift + Cmd + H` / `Ctrl + Shift + H`)**.

---

## Bagian V: Arsitektur Sistem Pemutaran Audio (*Playback Engine*)

1. **Pemindaian & Penerjemahan Kamus Musik (*Dictionary*):** Saat tombol **Putar (`Spacebar`)** ditekan, mesin audio membaca notasi beserta seluruh teks instruksi (`Allegro`, `ritardando`, `pizzicato`, `staccato`, `crescendo`) dan menerjemahkannya menjadi perintah MIDI otomatis (perubahan tempo bertahap, pemendekan durasi nada, hingga pergantian artikulasi suara instrumen).
2. **Humanisasi & Interpretasi Musikal (`Putar -> Interpretasi`):** Mengatur gaya permainan dari *Meccanico* (kaku sesuai ketukan) menuju *Espressivo* (memberi aksen alami pada ketukan berat dan puncak melodi) serta menambahkan kelenturan tempo (*Rubato*). Pengguna juga dapat memakai **Tempo Langsung (*Live Tempo*)** untuk mengetuk tempo secara manual seperti dirigen.
3. **Konsol Pencampur Audio (`Mixer` — Pintasan `M`):** Menyediakan jalur volume (*Fader*), keseimbangan kiri-kanan (*Panning*), tombol **`S` (Solo)**, **`M` (Mute)** untuk tiap instrumen, serta pengaturan gema ruangan (*Master Reverb*) dan penyeteman laras instrumen virtual.

---

## Bagian VI: Karakteristik & Perbandingan Wujud Hasil Ekspor PDF vs PNG

Saat partitur selesai disusun, pemilihan format ekspor antara **PDF** dan **PNG** menentukan bagaimana wujud fisik, ketajaman garis, serta kegunaan dokumen tersebut di perangkat lain.

### 1. Hasil Ekspor Dokumen PDF (`Berkas -> Ekspor -> PDF`)
* **Teknologi Gambar:** **Grafis Vektor Murni (*Vector Graphics*)**. Garis paranada, lengkungan busur *slur*, kepala not, dan huruf disimpan sebagai rumus koordinat matematis, bukan susunan kotak piksel.
* **Wujud & Ketajaman Hasil Jadi:**
  * Jika berkas PDF dibuka di komputer, tablet, atau ponsel lalu diperbesar (*zoom in*) hingga **1000% atau lebih**, setiap lengkungan not dan garis paranada tetap **tajam sempurna, mulus, dan tidak pernah pecah atau bergerigi**.
  * Tanda bantu layar (seperti kotak komentar kuning, batas margin biru, atau garis pemisah baris) **otomatis dihilangkan** sehingga halaman tampak bersih seperti buku partitur cetakan penerbit.
  * Ukuran berkas sangat ringan (umumnya hanya ratusan kilobyte untuk puluhan halaman) meskipun memuat banyak halaman.
* **Struktur Berkas Keluaran yang Dihasilkan:**
  * **Skor Penuh Saja:** Menghasilkan 1 berkas PDF multi-halaman berisi partitur lengkap konduktor.
  * **Skor dan Semua Bagian dalam Satu Berkas:** Menghasilkan 1 berkas PDF induk di mana halaman-halaman awal berisi skor penuh, diikuti langsung oleh halaman partitur masing-masing pemain instrumen di bagian belakang.
  * **Skor dan Semua Bagian dalam Berkas Terpisah:** Menghasilkan banyak berkas PDF sekaligus di dalam satu folder (misal: `Karya - Skor Penuh.pdf`, `Karya - Biola I.pdf`, `Karya - Suling.pdf`) yang siap dibagikan ke masing-masing pemain musik.
  * **Opsi Warna:** Dapat diatur menjadi **Hitam-Putih Murni** (standar percetakan) atau **Berwarna** (jika menggunakan pewarnaan nada edukasi).

### 2. Hasil Ekspor Gambar PNG (`Berkas -> Ekspor -> Grafik -> PNG`)
* **Teknologi Gambar:** **Grafis Raster / Bitmap (*Pixel-Based*)**. Seluruh halaman atau potongan notasi diubah menjadi susunan titik-titik piksel tetap berdasarkan pengaturan kerapatan **DPI (*Dots Per Inch*)**.
* **Wujud & Ketajaman Hasil Jadi:**
  * **Sangat Bergantung pada Resolusi DPI:**
    * Jika diekspor pada **72–96 DPI**, hasil gambar ringan untuk tampilan web/ponsel, namun akan terlihat pecah/kabur (*pixelated*) jika dicetak di kertas.
    * Jika diekspor pada **300–600 DPI** (atau hingga **1200 DPI** untuk percetakan buku), hasil gambar terlihat sangat tajam pada ukuran cetak normal, namun ukuran berkasnya jauh lebih besar (beberapa megabyte per halaman).
  * **Dukungan Latar Belakang Transparan (*Transparent Background*):** Keunggulan utama PNG adalah kemampuannya menghilangkan warna putih kertas sehingga **hanya garis paranada hitam dan not baloknya saja yang muncul** tanpa kotak putih di belakangnya.
  * **Penomoran Halaman Otomatis:** Jika partitur terdiri dari 5 halaman, ekspor PNG otomatis menghasilkan 5 berkas gambar terpisah (`Judul_001.png`, `Judul_002.png`, dst.).
* **Wujud Hasil Potongan Sebagian (`Seleksi Grafik` — `Option + G` / `Alt + G`):**
  * Pengguna dapat menarik kotak seleksi mengelilingi **2 hingga 4 birama tertentu saja**, lalu menempelkannya langsung ke dalam **Microsoft Word, PowerPoint, atau Google Docs**. Hasilnya berupa potongan klip notasi bersih tanpa margin kertas kosong di sekelilingnya—sangat ideal untuk menyusun soal ujian musik, buku teori, atau slide presentasi.

### 3. Tabel Perbandingan Kapan Memilih PDF vs PNG

| Aspek Penilaian | Hasil Ekspor **PDF** | Hasil Ekspor **PNG** |
| :--- | :--- | :--- |
| **Sifat Garis & Ketajaman** | **Vektor murni** (tidak pernah pecah pada pembesaran berapa pun). | **Piksel / Raster** (tajam sesuai angka DPI yang dipilih saat ekspor). |
| **Jumlah Halaman per Berkas** | **Multi-halaman** (seluruh lagu tergabung rapi dalam 1 dokumen). | **Satu gambar per halaman** (halaman 1, 2, 3 menjadi file terpisah). |
| **Latar Belakang Kertas** | Selalu memiliki bidang halaman kertas (putih). | Mendukung **latar belakang transparan** (tembus pandang). |
| **Penggunaan Terbaik** | Pencetakan buku partitur, distribusi lembar pemain musik (*parts*), tampilan tablet konduktor/pemain, dan arsip master. | Menyisipkan potongan contoh melodi ke dalam soal ujian Word, slide PowerPoint, infografis, atau unggahan media sosial. |
