// Küfür / uygunsuz ifade tespiti (Türkçe)
const BAD_WORDS = [
  "amk",
  "aq",
  "amına",
  "amini",
  "amcık",
  "amcik",
  "orospu",
  "orosbu",
  "piç",
  "pic",
  "sik",
  "siktir",
  "sikim",
  "yarrak",
  "yarak",
  "göt",
  "got",
  "götveren",
  "bok",
  "boktan",
  "kahpe",
  "kahbe",
  "pezevenk",
  "ibne",
  "top",
  "puşt",
  "pust",
  "salak",
  "gerizekalı",
  "gerizekali",
  "aptal",
  "mal",
  "oç",
  "oc",
];

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]/g, "");
}

export function containsProfanity(text: string): boolean {
  if (!text) return false;
  const norm = normalize(text);
  return BAD_WORDS.some((w) => {
    const wn = normalize(w);
    return wn.length >= 2 && norm.includes(wn);
  });
}

export function hasProfanity(text: string): boolean {
  return containsProfanity(text);
}
