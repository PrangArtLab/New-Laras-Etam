# Panduan Komprehensif & Mendalam: Anatomi Antarmuka, Ribbon, Sheet Setup, Penulisan Notasi, serta Ekspor-Impor PDF & Audio di Avid Sibelius

Panduan ini mencakup bedah teknis seluruh ekosistem **Avid Sibelius**—mulai dari anatomi *Title Bar* dan ke-11 tab *Ribbon*, adaptasi pengoperasian lintas perangkat (**Mobile, Tablet, Mac, dan Windows** dalam orientasi **Potret maupun Landscape**), pengaturan kertas (*Document/Sheet Setup*), teknik penulisan notasi tingkat lanjut, hingga alur kerja **Impor dan Ekspor PDF, Audio, Grafik, dan Data Lintas Aplikasi**.

---

## Bagian I: Anatomi Bilah Judul (*Title Bar*) & Adaptasi Lintas Perangkat

### 1. Struktur *Title Bar* (Bilah Paling Atas pada Antarmuka)
* **Tombol Kontrol Jendela (Kiri/Kanan).**
  * **macOS:** Tiga lingkaran standar di pojok kiri atas — **Merah** (*Close* `Cmd + W` untuk menutup skor aktif tanpa mematikan aplikasi), **Kuning** (*Minimize* `Cmd + M` ke Dock), dan **Hijau** (*Full Screen* `Ctrl + Cmd + F` untuk memaksimalkan ruang kanvas).
  * **Windows:** Tiga ikon standar di pojok kanan atas — `_` (*Minimize*), `□` (*Maximize/Restore*), dan `✕` (*Close* `Alt + F4`).
  * **Mobile & Tablet (iOS/Android):** Digantikan oleh tombol navigasi **`<` (Kembali ke Galeri Proyek)** di sudut kiri atas layar.
* **Ikon & Nama Berkas (`Bach BWV 80 mov 1`).**
  * Ikon ungu-hitam di sebelah kiri judul menandakan berkas proyek asli Sibelius (`.sib`).
  * **Pintasan Jalur Direktori:** Pada Mac, **`Cmd + Klik`** pada teks judul memunculkan *dropdown* lokasi penyimpanan file di Finder. Pada Windows, mengarahkan kursor pada tab dokumen menampilkan jalur lengkap foldernya.

### 2. Adaptasi Antarmuka di Mobile, Tablet, Mac & Windows (Potret vs Landscape)

| Perangkat | Orientasi **Landscape** (Mendatar) | Orientasi **Potret** (Tegak) | Mekanisme Kontrol & Navigasi Khas |
| :--- | :--- | :--- | :--- |
| **Mac & Windows** *(Desktop & Laptop)* | Menampilkan **Ribbon penuh (11 tab)** di bagian atas, kanvas skor di tengah, serta panel melayang (*Keypad, Inspector, Navigator, Transport*) yang dapat disematkan (*docked*) di tepi layar. | *Ribbon* memadatkan label teks menjadi ikon grup; sangat efektif untuk meninjau proporsi 1 halaman penuh secara vertikal sebelum dicetak. | **Keyboard + Mouse:** Input huruf nada (`A–G`) + tombol angka *Numpad* untuk panel *Keypad*. Padanan pintasan: **`Cmd` (Mac) = `Ctrl` (Win)** dan **`Option` (Mac) = `Alt` (Win)**. |
| **Tablet** *(iPadOS & Android Tab)* | Menampilkan *Ribbon* penuh di bagian atas mirip versi desktop; panel **Keypad** melayang di sudut kanan bawah agar mudah dijangkau ibu jari. | *Ribbon* berubah menjadi **bilah geser horizontal** (*scrollable toolbar*) di atas; panel *Keypad* menempel rapi di bagian bawah layar. | **Sentuh + Stylus:** Cubit (*pinch*) untuk zoom, geser 2 jari untuk menggulir kanvas. Apple Pencil / S-Pen mendukung tulisan tangan langsung yang otomatis dikonversi menjadi not balok. |
| **Mobile** *(iPhone & Android)* | Kanvas otomatis beralih ke mode **Panorama** (memanjang ke samping tanpa putus halaman); panel *Keypad* berpindah ke sisi kanan layar. | *Ribbon* diringkas ke dalam **Menu Utama (≡)** & **Command Search (🔍)** di atas; *Keypad* tertanam permanen di bawah seperti papan ketik ponsel. | **Gestur Jari:** Ketuk langsung garis/spasi paranada untuk menaruh not; usap panel *Keypad* ke kiri/kanan untuk berpindah antar-6 halaman tombolnya. |

---

## Bagian II: Bedah Lengkap 11 Tab *Ribbon* Beserta Cara Kerjanya

### 1. Tab `File` (Warna Biru — Manajemen Proyek, Cloud & Ekspor)
Mengklik tab ini membuka layar penuh (*Backstage View*) yang membagi navigasi di sisi kiri dan pratinjau/opsi di sisi kanan. Pada Mobile & Tablet, tab ini terintegrasi dengan *Cloud Storage* (iCloud Drive, Google Drive, Dropbox) agar proyek dapat dikerjakan lintas perangkat secara sinkron.
* **New (`Cmd + N` / `Ctrl + N`).** Membuat skor baru dari galeri *Manuscript Paper* (ansambel, paduan suara, orkestra, solo, hingga kertas kosong).
* **Open (`Cmd + O` / `Ctrl + O`).** Membuka `.sib` serta mengonversi langsung file `.mid`, `.xml`/`.mxl`, dan `.mus`.
* **Save (`Cmd + S` / `Ctrl + S`) & Save As (`Shift + Cmd + S` / `Ctrl + Shift + S`).** Menyimpan proyek beserta pencadangan otomatis (*Auto-save*) berkala di folder *Backup Scores*.
* **Import, Export, Print (`Cmd/Ctrl + P`), & Preferences (`Cmd/Ctrl + ,`).** Dibahas mendalam pada **Bagian V & VI**.

### 2. Tab `Home` (Operasi Inti, Pemilihan Objek & Pengaturan Instrumen)
* **Clipboard & Selection.**
  * `Cut / Copy / Paste` (`Cmd/Ctrl + X, C, V`) serta `Capture Idea` (`Shift + I` — menyimpan motif melodi ke bank *Ideas*).
  * *System Selection:* Klik area kosong birama pertama lalu **`Shift + Klik`** (Desktop) atau **tarik tuas seleksi biru** (Mobile/Tablet) untuk memblok seluruh instrumen dari atas ke bawah dalam rentang birama tertentu.
  * `Filters` (`Shift + Cmd + F` / `Ctrl + Shift + F`): Menyaring elemen spesifik di dalam blok seleksi (misalnya hanya memilih lirik saja, dinamika saja, atau nada paling atas/bawah dalam akor).
* **Instruments.**
  * `Add or Remove` (`I`): Menambah, menghapus, atau mengubah urutan paranada instrumen pada skor.
  * `Instrument Change` (`Shift + Cmd + I` / `Ctrl + Shift + I`): Mengganti instrumen di tengah lagu pada satu paranada yang sama (misal: pemain Flute berganti memegang Piccolo).
  * `Transposing Score` (`Shift + Cmd + T` / `Ctrl + Shift + T`): Beralih antara tampilan nada bunyi asli (*Concert Pitch/C*) dan nada baca instrumen transposisi (seperti Terompet Bb atau Alto Saxophone Eb).
* **Bars.** Menambah birama di akhir (`Cmd/Ctrl + B`), menyisipkan di tengah (`Option + Cmd + B` / `Ctrl + Alt + B`), memecah (`Split`), menggabung (`Join`), atau menghapus birama penuh beserta isinya (`Cmd/Ctrl + Backspace`).
* **Edit.**
  * `Transpose` (`Shift + T`): Menaikkan/menurunkan nada berdasarkan interval atau mengganti tangga nada.
  * `Arrange` (`Shift + Cmd + V` / `Ctrl + Shift + V`): Mengaransemen ulang blok melodi/harmoni ke formasi instrumen berbeda secara otomatis sesuai wilayah nada instrumen tujuan.
  * `Explode` & `Reduce`: Memecah akor menjadi beberapa paranada terpisah atau meringkas banyak paranada menjadi reduksi piano.
* **Plug-ins.** Menjalankan skrip otomatis bawaan maupun pihak ketiga (penambahan nama not, pengecekan harmoni paralel, perbaikan enharmonik, hingga *Batch Processing* folder PDF).

### 3. Tab `Note Input` (Penulisan Notasi, Ritme & Polifoni)
* **Note Input.** `Input Notes` (`N` — mengaktifkan kursor biru), `Flexi-time` (`Shift + Cmd + F` / `Ctrl + Shift + F` — rekam *real-time* dari *MIDI Controller*), dan `Re-input Pitches` (mengubah tinggi nada tanpa mengubah nilai ketukan yang sudah ada).
* **Voice (`Option + 1..4` / `Alt + 1..4`).** Menulis hingga 4 jalur melodi independen dalam satu paranada (*Voice 1* biru tangkai ke atas, *Voice 2* hijau tangkai ke bawah). `Swap` (`Shift + V`) menukar posisi keduanya.
* **Edit & Transformations.** `Flip` (`X` — membalik arah tangkai not atau *slur*), `Double / Halve Note Values` (augmentasi/diminusi ritme), `Retrograde` (membalik urutan melodi dari belakang), dan `Invert` (membalik arah interval).
* **Triplets & Intervals.** Membuat pembagian ketukan tidak beraturan (`Cmd/Ctrl + 2..9`) dan menambah nada harmoni di atas (`1–9`) atau di bawah (`Shift + 1–9`) not terpilih.

### 4. Tab `Notations` *(Tab Aktif pada Gambar — Simbol & Tanda Musikal)*
* **Common.** `Clef` (`Q` — tanda kunci Treble, Bass, Alto, Tenor, Perkusi, Tab), `Key Signature` (`K` — tanda mula `#`/`b`), dan `Time Signature` (`T` — tanda birama `4/4`, `3/4`, `6/8`, ganjil `5/8`, `7/8`, serta *Pickup Bar*).
* **Lines (`L`).** `Slur` (`S`), `Crescendo` (`H`), `Decrescendo` (`Shift + H`), `Ottava` (`8va/8vb`), `Trill`, `Glissando`, pedal piano, dan tanda ulang kamar 1/2 (*1st/2nd Ending*). Tekan **`Spacebar`** (atau seret ujung biru di layar sentuh) untuk memanjangkan garis ke not berikutnya.
* **Symbols (`Z`).** *Fermata*, tanda napas (*Caesura*), *Segno*, *Coda*, teknik gesek (*arco, pizzicato, up/down-bow*), dan simbol perkusi.
* **Barline & Noteheads.** Mengubah garis birama (*Double, Final, Repeat, Invisible*) dan bentuk kepala not (silang `x` untuk drum/simbal, wajik untuk *harmonics*, atau tanpa tangkai).

### 5. Tab `Text` (Tipografi Skor, Lirik, Simbol Akor & Penomoran)
* **Styles.** `Title`, `Subtitle`, `Composer`, `Lyricist`, `Tempo` (`Option + Cmd + T` / `Ctrl + Alt + T`), `Expression` (`Cmd/Ctrl + E` untuk dinamika seperti *mf, cresc., dolce*), dan `Technique` (`Cmd/Ctrl + T` untuk instruksi permainan).
* **Format.** Mengatur jenis huruf teks dan *Music Font* (*Opus, Helsinki, Bravura, Petaluma*), ukuran, tebal/miring, dan perataan.
* **Lyrics (`Cmd/Ctrl + L`).** Mendukung hingga 5 baris bait lirik (*Lyrics Line 1–5*) serta impor langsung dari file teks (`From Text File`).
* **Chord Symbols (`Cmd/Ctrl + K`).** Penulisan simbol akor otomatis lengkap dengan diagram *fretboard* gitar.
* **Numbering.** Mengatur frekuensi `Bar Numbers` (nomor birama) dan menyisipkan `Rehearsal Marks` (`Cmd/Ctrl + R` — tanda kotak `[A]`, `[B]`, `[C]`).

### 6. Tab `Play` (Simulasi Audio & Konsol Mixer)
* **Transport.** `Play/Stop` (`Spacebar`), `Replay` (`Option + Spacebar` / `Ctrl + Spacebar`), `Move Playback Line to Selection` (`Y`), dan `Live Tempo` (merekam fluktuasi tempo secara manual lewat ketukan tombol seperti dirigen).
* **Setup.** Memilih mesin suara (*Sibelius Sounds, NotePerformer, VST/AU*).
* **Mixer (`M`).** Mengatur volume fader tiap instrumen, *panning* (kiri-kanan), **`S` (Solo)**, **`M` (Mute)**, dan *Master Reverb*.
* **Interpretation & Video.** Mengatur gaya permainan (*Meccanico* hingga *Espressivo*), *Rubato*, kamus istilah musik (`Dictionary`), serta sinkronisasi video (`Option + Cmd + V` / `Ctrl + Alt + V`).

### 7. Tab `Layout` (Tata Letak Halaman & Penghindar Tabrakan)
* **Document Setup (`Cmd/Ctrl + D`), Staff Spacing, Breaks, Magnetic Layout, & Hide Empty Staves.** Dibahas mendalam pada **Bagian III**.

### 8. Tab `Appearance` (Estetika Ukiran Musik / *Engraving*)
* **House Style.** Mengekspor/mengimpor seluruh standar desain visual (font, ketebalan garis, gaya tanda ulang) ke berkas `.lib` agar seragam antar-proyek.
* **Design & Position.** `Reset Position` (`Shift + Cmd + P` / `Ctrl + Shift + P`), `Reset Design` (`Shift + Cmd + D` / `Ctrl + Shift + D`), dan `Align in a Row` (`Shift + Cmd + R` / `Ctrl + Shift + R` — meluruskan dinamika/akor sejajar horizontal).
* **Engraving Rules (`Shift + Cmd + E` / `Ctrl + Shift + E`).** Pengaturan mikroskopis ketebalan garis paranada, kemiringan bendera not (*beam*), bentuk busur *slur/tie*, dan gaya *tuplet*.

### 9. Tab `Parts` (Sinkronisasi Skor Utama & Lembar Pemain)
* **Parts Setup (`W`).** Beralih cepat antara *Full Score* dan *Dynamic Part* tiap instrumen. Perubahan nada/ritme saling memperbarui secara *real-time*, namun pergeseran tata letak di dalam *Part* tidak merusak *Full Score*.
* **Multirests (`Shift + Cmd + M` / `Ctrl + Shift + M`).** Menggabungkan birama diam berturut-turut menjadi satu blok tanda diam bernomor pada lembar pemain.
* **Layout & Formatting.** `Copy Part Layout` untuk menyalin *breaks* dan jarak baris ke seluruh instrumen sekaligus.

### 10. Tab `Review` (Pemeriksaan Kualitas & Kolaborasi)
* **Comments (`Shift + Option + C` / `Shift + Alt + C`).** Menempelkan catatan revisi berwarna kuning pada partitur tanpa ikut tercetak pada mode ekspor PDF standar.
* **Versions & Compare.** Menyimpan riwayat revisi dalam satu file `.sib` dan membandingkan perbedaan antar-versi dengan penanda warna.
* **Proofing.** `Check Pitches Out of Range` (menandai nada merah jika di luar jangkauan instrumen) dan `Highlight Irregular Bars` (menandai birama yang kelebihan/kekurangan ketukan).

### 11. Tab `View` (Navigasi Ruang Kerja & Panel Bantu)
* **Document View.** `Panorama` (`Shift + P` — kanvas memanjang tanpa batas halaman untuk input cepat) dan `Page View`.
* **Invisibles.** Menampilkan batas margin, tanda *Layout Marks*, dan objek tersembunyi (`Hidden Objects`).
* **Panels.**
  * **Keypad (`Option + Cmd + K` / `Ctrl + Alt + K`).** Panel utama berisi **6 halaman tombol**:
    1. *Common Notes:* Nilai not (bulat hingga sepertigapuluhdua), tanda diam, titik (*dot*), dan aksidental dasar (`#`, `b`, `♮`).
    2. *More Notes:* Nilai not mikro (seperenampuluhempat) dan *double dot*.
    3. *Beams/Tremolos:* Pemisahan/penggabungan bendera not (*beam*) dan garis getar (*tremolo*).
    4. *Articulations:* Tanda *staccato, tenuto, accent, marcato*, dan *fermata*.
    5. *More Accidentals:* Aksidental mikrotonal (*quarter-tone*) dan *double sharp/flat*.
    6. *Jazz Articulations:* Tanda *fall, doit, scoop, bend*, dan *plop*.
  * **Inspector (`Shift + Cmd + I` / `Ctrl + Shift + I`).** Mengatur koordinat X/Y, skala, dan properti spesifik objek terpilih.
  * **Navigator (`Option + Cmd + N` / `Ctrl + Alt + N`).** Peta mini untuk berpindah halaman cepat.
  * **Transport (`Option + Cmd + T` / `Ctrl + Alt + T`).** Panel kecil kontrol pemutaran dan pembaca waktu.

---

## Bagian III: Pengaturan Kertas & Tata Letak (*Sheet & Page Setup*)

Pengaturan fisik kertas dikendalikan melalui **`Layout -> Document Setup` (`Cmd + D` / `Ctrl + D`)**:

1. **Ukuran Kertas (*Page Size*) & Orientasi.**
   * Pilih standar kertas (**A4, Letter, A3, B4, Octavo**) dan orientasi (**Portrait** atau **Landscape**).
   * **Staff Size (Rastral Size):** Mengatur tinggi fisik paranada dalam milimeter (misal: `7.0 mm` untuk solo/buku ajar, `5.0 mm` untuk skor orkestra besar). Mengubah nilai ini otomatis menskalakan seluruh elemen notasi secara proporsional.
2. **Margin Kertas & Indentasi (*Page & Staff Margins*).**
   * Atur margin atas halaman pertama lebih lebar untuk memberi ruang bagi *Title* dan *Composer*.
   * Atur *Staff Margin* kiri agar nama instrumen lengkap (*"Violin I"*) pada baris pertama muat tanpa terpotong.
3. **Pengaturan Baris & Halaman (*Breaks & Spacing*).**
   * **System Break (`Return/Enter`):** Klik garis birama → tekan `Return/Enter` untuk memaksa birama berikutnya turun ke baris baru.
   * **Page Break (`Cmd + Return` / `Ctrl + Enter`):** Memaksa birama berikutnya pindah ke halaman baru (ideal diletakkan saat pemain memiliki jeda diam untuk membalik kertas).
   * **Auto Breaks:** Mengunci jumlah birama tetap per baris (misalnya selalu 4 birama per baris pada *lead sheet*).
   * **Optimize Staff Spacing (`Shift + Cmd + M` / `Ctrl + Shift + M`):** Merenggangkan jarak vertikal antar-instrumen secara otomatis bila lirik atau nada tinggi hampir bertabrakan.
   * **Hide Empty Staves (`Shift + Cmd + H` / `Ctrl + Shift + H`):** Menyembunyikan baris instrumen yang diam penuh dalam satu sistem (standar skor orkestra).

---

## Bagian IV: Teknik Penulisan Notasi, Lirik, Akor & Ekspresi

1. **Alur Penulisan Not (*Step-Time, Touch/Stylus, & Flexi-Time*).**
   * **Keyboard/Keypad:** Tekan `N` → pilih nilai ketukan di *Keypad* (angka Numpad `4` = seperempat, `3` = seperdelapan, `0` = tanda diam) → ketik huruf nada `A–G`. Tekan `Cmd/Ctrl + Panah Atas/Bawah` untuk pindah oktaf, serta Numpad `7` (`#`), `8` (`b`), atau `9` (`♮`) untuk kromatik.
   * **Mobile/Tablet:** Pilih nilai ketukan di *Keypad* → ketuk langsung garis/spasi paranada (geser jari naik/turun sebelum melepas untuk presisi nada), atau tulis langsung dengan Apple Pencil / S-Pen.
   * **MIDI Real-Time (`Shift + Cmd + F` / `Ctrl + Shift + F`):** Mainkan langsung lewat *MIDI Controller* mengikuti metronom.
2. **Penulisan Polifoni (*Voices 1–4*).**
   * Gunakan `Option + 1` / `Alt + 1` (*Voice 1*, tangkai ke atas) dan `Option + 2` / `Alt + 2` (*Voice 2*, tangkai ke bawah) untuk menulis dua melodi berbeda dalam satu paranada (seperti Sopran & Alto). Tanda diam *Voice 2* yang tidak diperlukan dapat disembunyikan dengan `Shift + Cmd + H` / `Ctrl + Shift + H`.
3. **Penulisan Lirik (`Cmd/Ctrl + L`), Akor (`Cmd/Ctrl + K`), & Ekspresi.**
   * **Lirik:** Ketik suku kata → tekan **`Spasi`** untuk lompat ke not berikutnya, atau tekan **`-`** untuk memisahkan suku kata dalam satu kata (`me - nya - nyi`). Tekan `Spasi` melewati beberapa not untuk membuat garis perpanjangan nada (*melisma*). Gunakan `Option + Cmd + L` / `Ctrl + Alt + L` untuk bait kedua.
   * **Simbol Akor:** Klik di atas ketukan → ketik `Cmaj7`, `F#m7b5`, atau `G/B` → tekan `Spasi` atau `Tab` untuk melompat ke ketukan/birama berikutnya.
   * **Dinamika & Garis:** Tekan `Cmd/Ctrl + E` lalu tahan `Cmd/Ctrl` sambil mengetik `p, m, f, s, z` untuk huruf dinamika miring tebal (*pp, mf, ff, sfz*). Blok beberapa not lalu tekan `S` (*Slur*), `H` (*Crescendo*), atau `Shift + H` (*Decrescendo*).

---

## Bagian V: Bedah Mendalam Pengelolaan PDF (Ekspor, Cetak Booklet & Impor PDF)

### 1. Ekspor PDF Langsung (`File -> Export -> PDF`)
Fitur ekspor PDF bawaan menghasilkan dokumen vektor murni (garis paranada, kepala not, dan huruf tetap tajam 100% saat diperbesar tanpa batas):
* **Empat Pilihan Struktur Output:**
  1. **Score Only:** Hanya mengekspor skor penuh (*Full Score*).
  2. **Score and All Parts (Single File):** Menggabungkan skor penuh di halaman awal diikuti seluruh partitur instrumen dalam satu file PDF induk.
  3. **Score and All Parts (Separate Files):** Membuat file PDF terpisah untuk skor penuh dan setiap instrumen secara otomatis dengan penamaan terstruktur (misal: `Bach BWV 80 mov 1 - Full Score.pdf`, `Bach BWV 80 mov 1 - Violin I.pdf`).
  4. **Parts Only (Separate Files / Single File):** Hanya mengekspor lembar pemain tanpa skor konduktor.
* **Opsi Tampilan & Penamaan:**
  * **Include Coloured Objects:** Jika dicentang, warna pada *Voice Colors* atau warna objek kustom ikut tercetak; jika tidak dicentang, seluruh partitur otomatis dikonversi ke hitam-putih murni siap cetak.
  * **Naming Convention:** Mengatur pola penamaan otomatis menggunakan token seperti `%Title%`, `%PartName%`, dan `%Date%`.
  * **Batch Export (`Home -> Plug-ins -> Batch Processing -> Export Folder of Scores to PDF`):** Mengonversi puluhan file `.sib` di dalam satu folder (beserta subfoldernya) menjadi PDF sekaligus dalam sekali klik.

### 2. Pencetakan PDF Lanjutan & Format Booklet (`File -> Print` / `Cmd + P` / `Ctrl + P`)
Jika membutuhkan fitur yang tidak ada di menu *Export PDF* standar, gunakan dialog **Print** lalu pilih *Microsoft Print to PDF* (Windows) atau *Save as PDF* (macOS):
* **Include View Options:** Mengizinkan pencetakan elemen bantu layar seperti *Highlight* stabilo kuning, catatan komentar (*Comments*), atau *Layout Marks* ke dalam PDF untuk keperluan koreksi/pembelajaran.
* **Booklet Printing & 2-Up:** Mengatur pencetakan 2 halaman partitur berdampingan dalam satu lembar kertas besar (misalnya 2 halaman A4 dalam 1 lembar A3) dengan urutan halaman lipat buku otomatis (*saddle-stitch*).
* **Catat Penting Versi Aplikasi:** Fitur *File -> Export -> PDF* langsung tersedia penuh di **Sibelius Ultimate** dan **Sibelius Artist** (serta paket berlangganan Mobile/Tablet). Pada versi gratis (**Sibelius First**), pembuatan PDF dilakukan melalui menu **Print -> Save as PDF / Microsoft Print to PDF**.

### 3. Impor PDF ke Sibelius (`File -> Import` / *PhotoScore Lite*)
Berkas PDF bukanlah format notasi terstruktur sehingga tidak bisa langsung dibuka seperti MusicXML, melainkan harus dipindai melalui aplikasi pendamping terintegrasi **PhotoScore & NotateMe Lite**:
1. Buka **`File -> New -> Import`** (atau buka **PhotoScore Lite** secara langsung) → pilih **`Open PDFs`**.
2. Pilih resolusi pemindaian (disarankan **300 DPI** untuk skor cetak bersih atau **600 DPI** untuk partitur berukuran kecil) serta tentukan nomor halaman PDF yang ingin dipindai.
3. **Proses Proofreading:** PhotoScore menampilkan gambar PDF asli di panel atas dan hasil pembacaan notasinya di panel bawah. Birama yang kelebihan/kekurangan ketukan akan ditandai garis merah agar bisa diperbaiki terlebih dahulu.
4. Klik tombol **`Send to Sibelius`** di bilah atas PhotoScore; seluruh notasi otomatis terbuka di kanvas Sibelius sebagai skor yang dapat diedit penuh.

---

## Bagian VI: Mekanisme Impor & Ekspor Non-PDF (`Audio, Graphics, MIDI, MusicXML`)

### 1. Mekanisme Impor (`File -> Import`)
* **MusicXML (`.xml` / `.mxl`):** Format paling akurat untuk transfer antar-aplikasi notasi (MuseScore, Dorico, Finale, StaffPad). Menyediakan **Instrument Mapping** otomatis dan opsi mempertahankan atau menghitung ulang tata letak asli.
* **MIDI (`.mid` / `.midi`):** Mengubah rekaman DAW (*Logic Pro, Cubase, FL Studio*) menjadi partitur. Dilengkapi pengaturan **Quantization** (pembulatan nilai not terkecil misal `1/16`), **Split Point** (pemisahan otomatis tangan kanan/kiri piano di `C4`), dan **Simplify Notation**.
* **AudioScore Lite:** Merekam nyanyian atau permainan instrumen tunggal lewat mikrofon dan mengonversinya menjadi notasi.

### 2. Mekanisme Ekspor Lainnya (`File -> Export`)
* **Audio (`WAV` & `MP3`):** Merender suara instrumen virtual (*Sibelius Sounds, NotePerformer, VST/AU*) menjadi audio stereo. **WAV** mendukung kualitas master tanpa kompresi **16-bit / 24-bit (`44.1 kHz – 96 kHz`)**, sedangkan **MP3** (`128–320 kbps`) ideal untuk distribusi latihan.
* **Graphics (`SVG, EPS, PNG, TIFF`):** Mengekspor halaman ke gambar vektor (**SVG/EPS**) atau bitmap resolusi tinggi hingga **1200 DPI** dengan latar transparan. Untuk mengambil potongan 2–4 birama saja ke Word/PowerPoint, gunakan **`Select Graphic` (`Option + G` / `Alt + G`)** → tarik kotak seleksi → salin-tempel (`Cmd/Ctrl + C` lalu `Cmd/Ctrl + V`).
* **MIDI (`.mid`), MusicXML (`.mxl`), & Previous Version:** Mengekspor data mentah untuk DAW, kolaborasi lintas software notasi, atau menyimpan `.sib` agar kompatibel dengan Sibelius versi lama.
