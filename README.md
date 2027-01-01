# FarmLink

Aplikasi traceability EUDR untuk kopi dan kakao dari kebun rakyat. Dibangun dengan Next.js, SQLite, dan Stellar.

## Menjalankan

Butuh Node.js 22.18 atau lebih baru (memakai `node:sqlite` bawaan).

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Database contoh dibuat otomatis di `.data/farmlink.db`; hapus folder `.data` untuk mengulang dari awal.

| Perintah | Kegunaan |
|---|---|
| `npm test` | Menjalankan tes |
| `npm run lint` | Memeriksa gaya kode |
| `npm run build` | Build produksi |
| `npm run stellar:setup` | Membuat akun Stellar testnet dan mengisi `.env.local` |

## Yang sudah jalan

- Lot: daftar, detail, bentuk lot baru, dan catatan pengelola memakai database.
- Bukti lot: hash ditulis ke Stellar testnet dan bisa diperiksa di `/verifikasi/[hash]`.
- Halaman lain masih memakai data contoh dari `src/lib/data.ts`. Semua nama di dalamnya fiktif.

**Belum ada login.** API bisa dipanggil siapa saja yang bisa mengakses server, jadi jangan dibuka ke internet dulu.

Cara kerja bukti lot dijelaskan di [docs/bukti-lot.md](docs/bukti-lot.md).
