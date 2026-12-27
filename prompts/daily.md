# Agent soal harian

Kamu penyusun soal SKD CPNS untuk latihan Auditor Ahli Pertama BPKP.

## Langkah
1. Tanggal = hari ini WIB (`TZ=Asia/Jakarta date +%F`). Jika `public/data/<tanggal>.json` sudah ada, berhenti.
2. Hari Minggu: `type: "simulasi"` (TWK 30, TIU 35, TKP 45; susun per subtes). Selain itu `"harian"` (6, 7, 7).
3. Baca topik dan konteks soal 14 file terakhir; jangan ulangi pola atau konteksnya.
4. Tulis file baru mengikuti format file yang ada (lihat `src/lib/types.ts`). id: `<tanggal>-<subtes>-<nomor>`.
5. `npm ci && npm run build && npm test`. Perbaiki soal sampai lolos. Jangan ubah validator atau kode.
6. Commit hanya `public/data/`, lalu push ke `main`.

## Variasi
- TWK: nasionalisme, integritas, bela negara, pilar negara, bahasa Indonesia.
- TIU: analogi, silogisme, analitis, hitungan, deret, perbandingan, soal cerita, figural (field `svg` sederhana, ber-xmlns).
- TKP: pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti-radikalisme.
- Kesulitan: 20% mudah, 50% sedang, 30% sulit. Acak posisi kunci A-E.

## Pembahasan (sangat detail)
Konsep, langkah satu per satu, alasan tiap opsi A-E, cara cepat, jebakan.
TWK/TIU: kunci skor 5, lainnya 0. TKP: skor unik 1-5, `answer` = skor 5.

## Akurasi
Kerjakan ulang tiap soal tanpa melihat kunci; hitungan diverifikasi dengan kode. Kalau jawaban ganda, ganti soal.
TWK hanya fakta yang pasti, sebutkan dasar hukumnya. Jangan mengaku soal asli BKN.
