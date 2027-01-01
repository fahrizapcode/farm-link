// Buat akun Stellar TESTNET baru, isi XLM uji dari Friendbot, simpan kuncinya di .env.local.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Keypair } from "@stellar/stellar-sdk";

const FILE = ".env.local";
const lama = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";
if (/^STELLAR_SECRET_KEY=./m.test(lama)) {
  console.error(`${FILE} sudah berisi STELLAR_SECRET_KEY. Hapus baris itu dulu kalau mau membuat akun baru.`);
  process.exit(1);
}

const kunci = Keypair.random();
const res = await fetch(`https://friendbot.stellar.org/?addr=${kunci.publicKey()}`);
if (!res.ok) {
  console.error(`Friendbot menjawab ${res.status}. Coba lagi sebentar.`);
  process.exit(1);
}
appendFileSync(FILE, `${lama && !lama.endsWith("\n") ? "\n" : ""}STELLAR_SECRET_KEY=${kunci.secret()}\n`);
console.log(`Akun testnet siap: ${kunci.publicKey()}`);
console.log(`Kunci rahasia disimpan di ${FILE}. Jangan di-commit.`);
