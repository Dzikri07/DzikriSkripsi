# Backend Backlog — Petani Sawi

> Dokumen ini memisahkan seluruh pekerjaan backend, integrasi data nyata, dan validasi penelitian dari pekerjaan prototype frontend.
>
> **Status saat ini:** Prototype frontend. Fokus pengembangan sekarang adalah tampilan, alur pengguna, interaksi, dan simulasi fitur menggunakan data dummy/local state.
>
> **Prinsip:** Jangan membangun backend, menghubungkan database, mengintegrasikan layanan eksternal, atau mengklaim data simulasi sebagai data nyata sebelum tahap backend disetujui dan dikerjakan.

---

## 1. Batasan pekerjaan saat ini: frontend prototype

Pekerjaan yang boleh dilakukan pada tahap sekarang:

- Menyempurnakan UI/UX dan responsivitas aplikasi.
- Menyelesaikan alur onboarding, pemilihan kebutuhan, rekomendasi, perhitungan kebutuhan bahan, persiapan, dan tracker.
- Membuat interaksi tombol, form, tab, modal, badge, dan navigasi berfungsi di sisi frontend.
- Menggunakan data dummy/mock yang terpusat dan mudah diganti.
- Menambahkan simulasi notifikasi dan pengingat perawatan.
- Menyediakan empty state, loading state, error state, dan tampilan data yang belum tersedia.
- Menambahkan data uji/simulasi untuk mendemonstrasikan skenario aplikasi.
- Menjaga agar komponen UI tidak bergantung langsung pada implementasi backend tertentu.

**Jangan dilakukan sekarang:**

- Membuat API server atau endpoint backend.
- Membuat/migrasikan database produksi.
- Menghubungkan autentikasi pengguna sungguhan.
- Menghubungkan Firebase, layanan push notification, email, WhatsApp, atau layanan eksternal lain.
- Mengambil harga bahan atau data wilayah secara otomatis dari sumber eksternal.
- Mengklaim rekomendasi atau grafik dummy sebagai hasil eksperimen.
- Mengimplementasikan scheduler/server cron untuk notifikasi.
- Menyimpan data sensitif atau data pengguna sungguhan.

---

## 2. Arsitektur frontend yang disarankan

Pisahkan data dan logika simulasi dari komponen tampilan agar backend dapat ditambahkan nanti tanpa membongkar seluruh aplikasi.

Struktur konseptual yang disarankan (sesuaikan dengan struktur repository yang sudah ada; jangan memindahkan file secara masif tanpa kebutuhan):

```text
src/
  components/          # Komponen UI yang dapat digunakan ulang
  screens/             # Halaman/layar aplikasi
  data/
    mock/              # Seluruh data dummy untuk prototype
      alternatives.*
      criteria.*
      weights.*
      guide.*
      schedule.*
  services/
    recommendation/    # Antarmuka/fungsi perhitungan di sisi frontend
    tracker/           # Logika status task dan simulasi tracker
    notification/      # Logika notifikasi simulasi
  types/               # Tipe data dan kontrak objek
  utils/               # Helper tanggal, format, dan validasi
```

Ketentuan:

1. Komponen UI menerima data melalui props atau state, bukan mengimpor data dummy dari banyak lokasi.
2. Data dummy dikumpulkan di satu lokasi yang jelas.
3. Beri penanda yang mudah dikenali, misalnya `isMock`, `dataSource: "mock"`, atau komentar `MOCK DATA`.
4. Definisikan kontrak data/type yang kelak dapat dipakai oleh API.
5. Buat fungsi akses data di lapisan service/repository frontend. Untuk sekarang implementasinya membaca mock data.
6. Jangan menaruh token, secret, kredensial, atau private key di frontend.
7. Hindari membuat abstraksi berlebihan; struktur harus tetap sederhana untuk ukuran prototype.

---

## 3. Daftar pekerjaan backend yang ditunda

Semua item di bagian ini dikerjakan setelah prototype frontend disetujui dan kebutuhan backend ditentukan.

### 3.1 Database dan penyimpanan

- [ ] Menentukan DBMS dan arsitektur penyimpanan.
- [ ] Merancang skema database dan relasi.
- [ ] Menyimpan profil pengguna dan preferensi budidaya.
- [ ] Menyimpan lokasi/wilayah budidaya jika memang diperlukan.
- [ ] Menyimpan alternatif nutrisi dan media tanam.
- [ ] Menyimpan kriteria dan bobot metode pengambilan keputusan.
- [ ] Menyimpan riwayat rekomendasi yang pernah dihasilkan.
- [ ] Menyimpan jumlah tanaman dan kebutuhan bahan per sesi budidaya.
- [ ] Menyimpan siklus tanam, tanggal mulai, dan umur tanaman (HST).
- [ ] Menyimpan jadwal, status, dan riwayat penyelesaian task.
- [ ] Menyimpan pengukuran pertumbuhan aktual.
- [ ] Menyimpan data panen aktual.
- [ ] Menyimpan notifikasi, status baca, dan riwayat pengiriman bila diperlukan.
- [ ] Menentukan kebijakan backup, retensi, dan pemulihan data.

### 3.2 Data penelitian dan validasi

Seluruh data berikut masih harus dikumpulkan, diverifikasi, atau ditetapkan setelah rancangan penelitian disetujui.

- [ ] Data alternatif kombinasi nutrisi dan media tanam yang benar-benar digunakan.
- [ ] Definisi operasional setiap alternatif dan kriteria.
- [ ] Data biaya bahan berdasarkan sumber dan waktu pengambilan data.
- [ ] Data ketersediaan bahan per wilayah jika fitur wilayah dipertahankan.
- [ ] Data pertumbuhan sawi samhong dari pengamatan/eksperimen.
- [ ] Data tinggi tanaman, jumlah daun, panjang akar, dan bobot basah sesuai rancangan penelitian.
- [ ] Data pengukuran pada waktu/HST yang konsisten.
- [ ] Data hasil panen dan prosedur penimbangannya.
- [ ] Data penilaian pakar untuk pembobotan kriteria.
- [ ] Dokumentasi sumber, satuan, tanggal, kondisi, dan metode pengumpulan data.
- [ ] Pemeriksaan data hilang, pencilan, konsistensi, dan kelayakan data.
- [ ] Penggantian seluruh nilai dummy dengan data yang telah diverifikasi.

**Catatan:** Jangan menetapkan angka penelitian hanya berdasarkan perkiraan. Nilai yang belum diverifikasi harus tetap diberi label simulasi.

### 3.3 BWM — Best-Worst Method

Jika BWM dipertahankan sebagai metode pembobotan:

- [ ] Menentukan kriteria dan definisi setiap kriteria.
- [ ] Menentukan pakar/responden yang berwenang memberikan penilaian.
- [ ] Menyusun instrumen pemilihan kriteria terbaik (Best) dan terburuk (Worst).
- [ ] Mengumpulkan perbandingan Best-to-Others dan Others-to-Worst.
- [ ] Mengimplementasikan proses optimasi untuk mendapatkan bobot.
- [ ] Menghitung dan memeriksa consistency ratio sesuai formulasi yang digunakan.
- [ ] Menyimpan hasil penilaian, bobot, dan dokumentasi perhitungan.
- [ ] Memvalidasi bobot bersama pembimbing/pakar.
- [ ] Menguji pengaruh perubahan bobot terhadap hasil rekomendasi.

**Penting:** Bobot statis/dummy pada prototype bukan bukti bahwa BWM telah dilakukan.

### 3.4 VIKOR — pemeringkatan alternatif

- [ ] Memastikan daftar alternatif dan kriteria final.
- [ ] Memastikan jenis kriteria benefit/cost.
- [ ] Menetapkan sumber data performa setiap alternatif.
- [ ] Memvalidasi normalisasi dan perhitungan nilai S, R, dan Q.
- [ ] Menetapkan parameter strategi kompromi (v) dan dasar pemilihannya.
- [ ] Memeriksa acceptable advantage dan acceptable stability.
- [ ] Menentukan himpunan solusi kompromi sesuai prosedur metode.
- [ ] Menyusun pengujian perhitungan menggunakan contoh data yang dapat dihitung manual.
- [ ] Membandingkan hasil implementasi dengan perhitungan independen.
- [ ] Mendokumentasikan hasil dan keterbatasan metode.

**Penting:** VIKOR memeringkat alternatif berdasarkan data dan bobot masukan. VIKOR sendiri tidak membuktikan bahwa suatu kombinasi menyebabkan pertumbuhan lebih baik.

### 3.5 Backend API dan integrasi

- [ ] Menentukan framework/backend setelah kebutuhan disepakati.
- [ ] Menentukan pola API dan format respons/error.
- [ ] Membuat endpoint profil dan preferensi pengguna jika diperlukan.
- [ ] Membuat endpoint data alternatif, kriteria, dan bobot.
- [ ] Membuat endpoint perhitungan/hasil rekomendasi.
- [ ] Membuat endpoint kebutuhan bahan.
- [ ] Membuat endpoint siklus tanam dan tracker.
- [ ] Membuat endpoint task dan penyelesaian task.
- [ ] Membuat endpoint pengukuran dan hasil panen.
- [ ] Membuat endpoint notifikasi dan status baca.
- [ ] Menambahkan validasi input, logging, dan penanganan error.
- [ ] Menambahkan autentikasi/otorisasi hanya jika skenario pengguna membutuhkannya.
- [ ] Menulis dokumentasi API.
- [ ] Mengintegrasikan frontend dengan API dan menghapus mock secara bertahap.

### 3.6 Smart notification dan pengingat perawatan

Pada tahap frontend sekarang, notifikasi hanya boleh berupa simulasi lokal. Implementasi pengiriman notifikasi sungguhan ditunda.

Pekerjaan backend/infra yang akan datang:

- [ ] Menetapkan aturan jadwal, tenggat, dan toleransi keterlambatan setiap task.
- [ ] Menetapkan zona waktu pengguna (default konteks Indonesia: Asia/Jakarta, tetapi jangan mengunci jika aplikasi kelak mendukung wilayah lain).
- [ ] Membuat scheduler/worker untuk memeriksa task yang jatuh tempo.
- [ ] Menentukan mekanisme pengiriman push notification.
- [ ] Menyiapkan service worker dan Push API atau layanan push yang dipilih.
- [ ] Menyimpan subscription endpoint/token secara aman.
- [ ] Mengelola izin notifikasi dan perangkat pengguna.
- [ ] Mencegah notifikasi duplikat.
- [ ] Menangani kegagalan pengiriman dan retry.
- [ ] Menyimpan riwayat pengiriman bila dibutuhkan.
- [ ] Menguji notifikasi saat browser/aplikasi tidak sedang terbuka.

**Aturan pengalaman pengguna yang direncanakan:**

1. Pengingat sebelum task jatuh tempo.
2. Peringatan ketika task melewati jadwal.
3. Peringatan lebih tegas ketika task terlambat lebih dari 24 jam.
4. Membaca notifikasi tidak otomatis menyelesaikan task.
5. Task hanya menjadi Completed setelah pengguna menyelesaikannya.
6. Task yang terlewat tidak boleh otomatis dianggap selesai atau dihapus.
7. Pesan tidak boleh mendiagnosis kondisi tanaman tanpa data yang mendukung.

**Batasan teknis:** JavaScript timer dan localStorage saja tidak dapat menjamin notifikasi dikirim ketika browser tertutup. Pengiriman yang andal memerlukan infrastruktur push dan/atau scheduler yang sesuai.

### 3.7 Pengukuran pertumbuhan dan hasil panen

- [ ] Menentukan protokol pengukuran tinggi tanaman.
- [ ] Menentukan cara menghitung jumlah daun dan mengukur panjang akar.
- [ ] Menentukan alat, satuan, waktu, dan frekuensi pengukuran.
- [ ] Menyimpan hasil pengukuran aktual dengan timestamp.
- [ ] Memisahkan data aktual dari target/ilustrasi pertumbuhan.
- [ ] Menentukan protokol penimbangan hasil panen.
- [ ] Menampilkan grafik berdasarkan data aktual.
- [ ] Membandingkan target dan realisasi hanya jika target memiliki dasar yang jelas.
- [ ] Menguji konsistensi pencatatan dan perhitungan.

### 3.8 Harga dan data wilayah

- [ ] Menentukan wilayah yang benar-benar didukung.
- [ ] Menentukan sumber harga bahan yang dapat dipertanggungjawabkan.
- [ ] Menyimpan tanggal pembaruan harga.
- [ ] Menentukan mekanisme pembaruan harga manual atau otomatis.
- [ ] Menentukan sumber data ketersediaan bahan.
- [ ] Menangani bahan yang tidak tersedia di wilayah tertentu.
- [ ] Menampilkan keterangan bahwa harga dapat berubah.

### 3.9 Keamanan, deployment, dan pemeliharaan

- [ ] Menentukan domain dan lingkungan deployment.
- [ ] Memisahkan environment development, staging, dan production.
- [ ] Menyimpan secret hanya di environment server.
- [ ] Menerapkan HTTPS.
- [ ] Menentukan kebijakan privasi dan persetujuan pengguna bila mengumpulkan data pribadi.
- [ ] Menambahkan pembatasan akses dan validasi server.
- [ ] Menyiapkan backup dan pemantauan layanan.
- [ ] Menyiapkan prosedur pemulihan jika layanan gagal.
- [ ] Menguji performa dan keamanan sebelum digunakan secara nyata.

---

## 4. Kebutuhan frontend yang tetap dikerjakan sekarang

Bagian ini bukan backend. Fitur-fitur berikut boleh diselesaikan menggunakan mock data dan simulasi lokal.

- [ ] Menyempurnakan tampilan seluruh layar dan navigasi.
- [ ] Memastikan tampilan responsif di ponsel dan desktop.
- [ ] Menyelesaikan semua interaksi tombol dan formulir.
- [ ] Membuat komponen notifikasi (bell, badge, panel, daftar notifikasi).
- [ ] Membuat simulasi status task: Upcoming, Due, Overdue, Critical, Completed.
- [ ] Membuat simulasi keterlambatan 1 jam, 24 jam, dan 48 jam.
- [ ] Membuat kontrol/simulator waktu untuk demonstrasi, tanpa mengubah jam perangkat.
- [ ] Membuat aksi tandai selesai, tandai dibaca, dan lewati dengan alasan.
- [ ] Mencegah notifikasi duplikat dalam sesi simulasi.
- [ ] Menampilkan label yang jelas bahwa data dan notifikasi masih simulasi.
- [ ] Memastikan status task dan jumlah badge konsisten di seluruh layar.
- [ ] Menambahkan empty state ketika belum ada jadwal atau notifikasi.
- [ ] Menambahkan konfirmasi untuk aksi yang mengubah status task.
- [ ] Menyiapkan contoh data dummy yang realistis dan konsisten.

---

## 5. Aturan penting untuk AI coding agent

Saat mengerjakan repository pada tahap prototype:

1. Fokus hanya pada frontend.
2. Jangan membuat backend atau database.
3. Jangan menambahkan dependensi backend atau layanan eksternal tanpa persetujuan.
4. Jangan menghapus fitur yang sudah ada.
5. Jangan mengubah metode VIKOR/BWM tanpa instruksi.
6. Jangan mengubah data dummy menjadi seolah-olah data penelitian nyata.
7. Simpan mock data terpisah dari komponen UI.
8. Buat simulasi notifikasi yang dapat diuji tanpa push notification sungguhan.
9. Beri komentar `TODO(BACKEND)` pada titik integrasi yang memang memerlukan backend.
10. Jangan membuat tombol yang tampak aktif tetapi tidak memiliki perilaku. Jika belum didukung, tampilkan status belum tersedia atau simulasi yang jelas.
11. Pertahankan teknologi dan pola proyek yang sudah ada kecuali ada alasan teknis kuat.
12. Setelah perubahan, jalankan pemeriksaan/build yang tersedia dan laporkan hasilnya secara jujur.

---

## 6. Kriteria selesai untuk prototype frontend

Prototype tahap ini dianggap siap ditinjau jika:

- [ ] Seluruh alur utama dapat didemonstrasikan dari awal sampai tracker.
- [ ] Tidak ada tombol utama yang mati atau navigasi yang rusak.
- [ ] Data dummy diberi label dan mudah diganti.
- [ ] Rekomendasi dapat didemonstrasikan dengan data simulasi.
- [ ] Perhitungan kebutuhan bahan dapat didemonstrasikan.
- [ ] Tracker dapat menampilkan status task.
- [ ] Simulasi notifikasi untuk task terlambat dapat diuji.
- [ ] Tampilan responsif dan tidak memiliki error UI yang mengganggu.
- [ ] Build frontend berhasil.
- [ ] Tidak ada klaim bahwa backend, push notification, database, atau data eksperimen sudah tersedia.

---

## 7. Catatan keputusan

**Keputusan tahap sekarang:** menyelesaikan prototype frontend terlebih dahulu.

**Pekerjaan yang ditunda:** seluruh backend, database, autentikasi, data penelitian final, validasi pakar, integrasi push notification, scheduler, API, deployment backend, dan pengujian produksi.

Dokumen ini merupakan backlog pekerjaan tahap berikutnya. Item dapat diperbarui setelah mendapat arahan dosen pembimbing dan setelah kebutuhan penelitian ditetapkan.
