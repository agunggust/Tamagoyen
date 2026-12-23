# Tamagoyen

Pet virtual ala Tamagotchi untuk iPhone, Windows, dan Mac: kucing oren pixel yang ikut menjalani harimu.

Tamagoyen punya empat stat yang turun seiring waktu. Kasih makan, mandikan, tidurkan, atau ajak kerja, dan ekspresinya ikut berubah.

## Yang baru: versi desktop (23 Desember 2026)

![Tamagoyen versi desktop saat kucing sedang tidur](docs/desktop.jpg)

- Tamagoyen sekarang punya versi desktop untuk Windows dan Mac, di `desktop/index.html`
- Aturan dan angka stat sama dengan widget iPhone, tapi diperbarui tiap 5 detik
- Semua tombol ada di satu layar: makan, camilan, kopi, main, olahraga, kerja, tidur, mandi, dan sakit
- Kucingnya punya kamar: langit di jendela ikut jam asli, isi mangkuk ikut stat Kenyang
- Mode Mini: jendela kecil yang selalu tampil di atas aplikasi lain
- Pengingat: notifikasi saat Tamagoyen lapar, bosan, ngantuk, atau dekil, selama aplikasinya terbuka

Mode Mini, Pengingat, dan penyimpanan ke akun Claude hanya ada saat dijalankan lewat app Claude. Ketiganya masih baru dan belum dites di aplikasi yang terpasang.

### Cara menjalankan versi desktop

- **Di browser:** unduh repo ini, lalu buka `desktop/index.html`. Data kucing disimpan di browser itu.
- **Sebagai aplikasi:** minta Claude membuat artifact dari `desktop/index.html` dengan capability `db`, `user`, `desktop`, dan `ui`. Buka artifact di app Claude desktop, lalu pilih **Pasang di desktop**.

Kucing di desktop dan di iPhone punya stat masing-masing, belum tersinkron.

## Tampilan widget iPhone

![Contoh widget Tamagoyen ukuran Small, Medium, dan Large saat dekil, tidur, senang, olahraga, dan sakit](docs/preview.png)

Gambar di atas adalah simulasi dari kode widget, bukan foto layar iPhone. Huruf di iPhone sedikit berbeda.

## Fitur widget iPhone

- Empat stat: Kenyang, Mood, Energi, Bersih
- Pilihan makan: Makan (+40 kenyang), Camilan (+15 mood, +5 kenyang), Kopi (+20 energi)
- Aktivitas: main, olahraga, kerja, dan tidur, masing-masing mengubah stat dengan kecepatan berbeda
- Tombol Sakit untuk hari ketika kamu sedang sakit
- Perkiraan jam Tamagoyen mulai lapar, ngantuk, bosan, atau dekil
- Tersedia untuk Home Screen, Lock Screen, dan Control Center
- Tanpa internet, lokasi, atau API key

## Cara kerja stat

Perubahan per jam, dalam persen:

| Kondisi | Kenyang | Mood | Energi | Bersih | Berhenti otomatis |
|---|---|---|---|---|---|
| Biasa | -8 | -5 | -6 | -4 | |
| Tidur | -4 | 0 | +12,5 | -2 | 12 jam |
| Main | -8 | +20 | -8 | -4 | 4 jam |
| Olahraga | -14 | +10 | -15 | -20 | 3 jam |
| Kerja | -8 | -6 | -9 | -4 | 12 jam |

Saat sakit, mood dan energi turun 3 persen lebih cepat per jam, kecuali sedang tidur. Stat di bawah 30 persen dianggap rendah.

Semua angka ini ada di `RATE`, `CAP`, `LOW`, dan `FOODS` di bagian atas `widget.js`, dan di bagian skrip `desktop/index.html`.

## Isi repo

- `widget.js`: kode widget iPhone
- `widget.json`: keterangan widget (nama, tampilan, cara pembaruan)
- `desktop/index.html`: versi desktop, satu file
- `docs/preview.png`, `docs/desktop.jpg`: gambar contoh

Widget iPhone dibuat untuk widget app Claude, dan perlu iOS 26.4 ke atas serta app Claude terbaru. Kodenya tidak bisa langsung dijalankan di Scriptable.

## Keterbatasan

- iOS menampilkan widget sebagai gambar diam. Stat dihitung dari jam, tapi gambarnya diperbarui sekitar tiap 40 menit atau setelah tombol ditekan.
- Widget iPhone tidak bisa mengirim notifikasi saat Tamagoyen lapar.

## Kredit

Ide widget pet pixel terinspirasi dari postingan iammclouven di Threads. Gambar kucing dan kodenya dibuat baru, dengan bantuan Claude.
