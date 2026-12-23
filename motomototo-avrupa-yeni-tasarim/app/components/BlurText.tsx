"use client";

type Segment = { text?: string; em?: boolean; br?: boolean };

/**
 * React Bits "BlurText" uyarlaması: kelimeler sırayla bulanıklıktan netleşir.
 * CSS animasyonu kullanır; JavaScript yüklenmese de metin görünür kalır.
 */
export default function BlurText({
  segments,
  className = "",
  step = 70,
  delay = 0,
}: {
  segments: Segment[];
  className?: string;
  step?: number;
  delay?: number;
}) {
  let i = 0;
  return (
    <span className={`blur-text ${className}`}>
      {segments.map((seg, si) => {
        if (seg.br) return <br key={`br-${si}`} />;
        const words = (seg.text || "").trim().split(/\s+/);
        const inner = words.map((w, wi) => {
          const k = i++;
          return (
            <span
              key={wi}
              className="bt-word"
              style={{ animationDelay: `${delay + k * step}ms` }}
            >
              {w}
            </span>
          );
        });
        // Kelimeler arası boşluk: inline-block margin yerine gerçek boşluk karakteri
        // (kopyala-yapıştır ve ekran okuyucu metni doğru kalsın).
        return seg.em ? (
          <em key={`seg-${si}`}>{words.map((w, wi) => [inner[wi], " "])}</em>
        ) : (
          <span key={`seg-${si}`}>{words.map((w, wi) => [inner[wi], " "])}</span>
        );
      })}
    </span>
  );
}
