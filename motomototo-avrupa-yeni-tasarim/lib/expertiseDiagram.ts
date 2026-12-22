/**
 * Araç durumu şeması: kendi çizimimiz olan üstten görünüm otomobil krokisi (280x344).
 * Ön taraf yukarıda, sağ taraf şemanın sağındadır.
 * Dolu `part` alanı tıklanabilir araç parçasıdır; boşsa dekoratif çizimdir.
 */

export const DIAGRAM_VIEWBOX = "0 0 280 344";

export type DiagramItem = {
  d: string;
  /** Doluysa tıklanabilir araç parçası; boşsa dekoratif çizim (gövde, tekerlek, cam, ayna). */
  part?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: string;
  strokeLinejoin?: string;
  opacity?: string;
};

const BODY = "#f1f5f9";
const WHEEL = "#94a3b8";
const GLASS = "#cbd5e1";

export const DIAGRAM_ITEMS: DiagramItem[] = [
  // Gövde tabanı
  {
    d: "M 140 14 C 196 14 224 38 230 92 L 238 168 L 238 260 L 226 318 C 218 334 190 336 140 336 C 90 336 62 334 54 318 L 42 260 L 42 168 L 50 92 C 56 38 84 14 140 14 Z",
    fill: BODY,
  },
  // Tekerlekler
  { d: "M 34 68 H 40 Q 44 68 44 72 V 104 Q 44 108 40 108 H 34 Q 30 108 30 104 V 72 Q 30 68 34 68 Z", fill: WHEEL },
  { d: "M 240 68 H 246 Q 250 68 250 72 V 104 Q 250 108 246 108 H 240 Q 236 108 236 104 V 72 Q 236 68 240 68 Z", fill: WHEEL },
  { d: "M 34 262 H 40 Q 44 262 44 266 V 298 Q 44 302 40 302 H 34 Q 30 302 30 298 V 266 Q 30 262 34 262 Z", fill: WHEEL },
  { d: "M 240 262 H 246 Q 250 262 250 266 V 298 Q 250 302 246 302 H 240 Q 236 302 236 298 V 266 Q 236 262 240 262 Z", fill: WHEEL },
  // Yan aynalar
  { d: "M 236 114 H 250 Q 254 114 254 118 V 126 Q 254 130 250 130 H 236 Z", fill: WHEEL },
  { d: "M 44 114 H 30 Q 26 114 26 118 V 126 Q 26 130 30 130 H 44 Z", fill: WHEEL },
  // Ön cam ve arka cam
  { d: "M 76 112 H 204 L 196 128 H 84 Z", fill: GLASS },
  { d: "M 84 236 H 196 L 204 250 H 76 Z", fill: GLASS },

  // ── Araç parçaları ──
  // Ön tampon
  {
    part: "Ön tampon",
    d: "M 84 18 H 196 Q 210 18 213 30 L 216 44 H 64 L 67 30 Q 70 18 84 18 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sağ ön çamurluk
  {
    part: "Sağ ön çamurluk",
    d: "M 194 44 H 218 Q 232 46 234 62 L 238 106 Q 238 112 232 112 H 204 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Kaput
  {
    part: "Kaput",
    d: "M 86 44 H 194 L 204 112 H 76 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sol ön çamurluk
  {
    part: "Sol ön çamurluk",
    d: "M 86 44 H 62 Q 48 46 46 62 L 42 106 Q 42 112 48 112 H 76 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sağ ön kapı
  {
    part: "Sağ ön kapı",
    d: "M 198 128 H 230 Q 238 130 238 140 V 180 Q 238 188 230 188 H 198 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Tavan
  {
    part: "Tavan",
    d: "M 98 128 H 182 Q 196 128 196 142 V 222 Q 196 236 182 236 H 98 Q 84 236 84 222 V 142 Q 84 128 98 128 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sol ön kapı
  {
    part: "Sol ön kapı",
    d: "M 82 128 H 50 Q 42 130 42 140 V 180 Q 42 188 50 188 H 82 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sağ arka kapı
  {
    part: "Sağ arka kapı",
    d: "M 198 188 H 230 Q 236 188 236 194 V 226 Q 236 236 224 236 H 198 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sol arka kapı
  {
    part: "Sol arka kapı",
    d: "M 82 188 H 50 Q 44 188 44 194 V 226 Q 44 236 56 236 H 82 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sağ arka çamurluk
  {
    part: "Sağ arka çamurluk",
    d: "M 204 250 H 230 Q 238 250 238 258 V 292 Q 236 306 222 308 L 204 308 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Bagaj kapağı
  {
    part: "Bagaj kapağı",
    d: "M 76 250 H 204 V 296 Q 204 308 192 308 H 88 Q 76 308 76 296 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Sol arka çamurluk
  {
    part: "Sol arka çamurluk",
    d: "M 76 250 H 50 Q 42 250 42 258 V 292 Q 44 306 58 308 L 76 308 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
  // Arka tampon
  {
    part: "Arka tampon",
    d: "M 72 308 H 208 Q 214 308 216 316 L 218 324 Q 218 330 212 330 H 68 Q 62 330 62 324 L 64 316 Q 66 308 72 308 Z",
    stroke: "#fff",
    strokeWidth: "1.5",
  },
];
