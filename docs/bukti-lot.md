# Bukti lot di Stellar

Tujuannya: siapa pun bisa memastikan data lot tidak berubah sejak dicatat, tanpa membuka data petani.

## Cara hash dibentuk

1. Tiap setoran diubah ke JSON kanonik (kunci terurut) bersama salt acak, lalu di-hash dengan SHA-256. Nama petani tidak ikut.
2. Hash setoran digabung menjadi satu Merkle root.
3. Merkle root dan data lot (kode, komoditas, kode HS, berat, tanggal) di-hash menjadi **hash bukti** 32 byte.
4. Hash bukti ditulis sebagai memo transaksi di Stellar testnet.

Status lot dan catatan pengelola tidak ikut di-hash karena boleh berubah setelah dicatat.

## Mencegah pencatatan ganda

Hash transaksi disimpan sebelum transaksi dikirim. Kalau koneksi putus, percobaan berikutnya memeriksa ledger dulu. Transaksi baru hanya dibuat kalau yang lama pasti gagal atau sudah kedaluwarsa.

## API

| Endpoint | Isi permintaan | Hasil |
|---|---|---|
| `POST /api/lots` | `{ kode, deskripsi, setoranIds }` | Lot baru |
| `PATCH /api/lots/:id` | `{ catatan }` | Lot dengan catatan pengelola |
| `POST /api/lots/:id/anchor` | `{}` | Status pencatatan |
| `GET /api/verify/:hash` | - | Hasil verifikasi |

Error selalu berbentuk `{ "error": "pesan" }`.

## Hasil verifikasi

| Status | Arti |
|---|---|
| `cocok` | Data, hash, dan catatan Stellar sama |
| `belum-dicatat` | Lot ada, hash belum ditulis ke Stellar |
| `menunggu` | Transaksi dikirim, belum terbaca |
| `data-berubah` | Data di database tidak lagi menghasilkan hash ini |
| `ledger-beda` | Catatan Stellar tidak ada atau isinya berbeda |
| `ledger-tak-terbaca` | Stellar sedang tidak bisa dihubungi |

## Batasan

- Hash yang cocok tidak membuktikan data awalnya benar.
- Pemeriksaan memakai akun pengirim yang tersimpan di database FarmLink. Pihak luar sebaiknya mencocokkannya dengan akun resmi yang diumumkan koperasi.
- Masih testnet, yang isinya dihapus berkala. Smart contract Soroban belum dibuat.
