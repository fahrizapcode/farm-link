# Akun dan akses

## Peran

| Peran | Halaman | Bisa mengubah |
|---|---|---|
| Admin koperasi | `/koperasi` | Lot, anggota tim |
| Staf ekspor | `/koperasi`, kecuali Tim & peran | Lot |
| Enumerator | `/lapangan` | - |
| Pengepul | `/pengepul` | - |
| Supervisor | `/supervisor` | - |
| Peninjau QC | `/qc` | - |

Aturannya ada di `src/lib/peran.ts`. Akses diperiksa dua kali: di `src/proxy.ts` sebelum halaman dibuka, lalu di API dan halaman yang membaca database (`wajibPeran`, `wajibHalaman`). Endpoint atau halaman baru yang memuat data wajib memanggil salah satunya.

## Membuat akun

1. Admin mengisi form di Tim & peran, lalu mengirim tautan yang muncul. Aplikasi belum mengirim email atau WhatsApp sendiri.
2. Anggota membuka tautan dan membuat kata sandi. Tautan berlaku 7 hari dan sekali pakai.
3. Untuk admin pertama, atau admin yang lupa sandi, jalankan di server:

```bash
npm run akun:tautan -- ramli@lestarigayo.coop.id
```

## Mode demo

Akun contoh tidak punya kata sandi dan bisa dibuka sekali klik dari halaman masuk. Mode ini menyala saat `npm run dev` dan mati di produksi, kecuali `DEMO_LOGIN=1`. Jangan nyalakan di server berisi data sungguhan. Akun contoh yang sudah dibuatkan kata sandi tidak bisa lagi dibuka lewat demo.

## Cara penyimpanan

- Kata sandi: scrypt dengan salt acak. Panjang minimal 10 karakter.
- Sesi: cookie `HttpOnly` berisi token acak; database hanya menyimpan hash-nya. Berlaku 12 jam, atau 30 hari dengan "Ingat saya". Di produksi cookie hanya dikirim lewat HTTPS.
- Lima kali gagal dalam 15 menit mengunci kontak tersebut sementara.
- Ganti sandi atau penonaktifan akun langsung mengakhiri semua sesinya.
- Tabel `jejak` mencatat siapa mengubah lot dan akun.

## Batasan

- Satu database untuk satu koperasi. Form `/daftar` masih contoh dan belum membuat koperasi atau akun.
- Belum ada batas percobaan per alamat IP.
