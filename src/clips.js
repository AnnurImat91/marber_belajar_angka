// Sumber tunggal data angka + teks suara. Dipakai oleh app DAN script generate-audio.
export const NUMS = [
  [1, 'SATU', 'Apel Merah'], [2, 'DUA', 'Jeruk Manis'], [3, 'TIGA', 'Pisang Kuning'],
  [4, 'EMPAT', 'Stroberi Segar'], [5, 'LIMA', 'Bintang Emas'], [6, 'ENAM', 'Balon Biru'],
  [7, 'TUJUH', 'Kupu-kupu'], [8, 'DELAPAN', 'Ikan Lucu'], [9, 'SEMBILAN', 'Donat Manis'],
  [10, 'SEPULUH', 'Bunga Ceria'],
].map(([num, word, item]) => ({ num, word, item }));

// key -> kalimat. Key = nama file: public/audio/<key>.mp3
export const CLIPS = {
  on: 'Suara aktif',
  test: 'Tes audio berhasil! Suara pemandu terdengar jelas dan siap digunakan.',
  oops: 'Belum tepat. Ayo hitung lagi!',
};
NUMS.forEach(({ num: n, word: w, item: i }) => {
  CLIPS[`num-${n}`] = `Angka ${w}`;
  CLIPS[`intro-${n}`] = `Angka ${w}. Ketuk ${i} untuk menghitung sampai ${w}!`;
  CLIPS[`count-${n}`] = `${w}!`;
  CLIPS[`done-${n}`] = `${w}! Hebat, ada ${w} ${i}!`;
  CLIPS[`again-${n}`] = `${w} ${i}`;
  CLIPS[`quiz-${n}`] = `Pilih jumlah ${i} yang sesuai dengan angka ${w}!`;
  CLIPS[`win-${n}`] = `Pintar sekali! Ini adalah ${w} ${i}!`;
});
