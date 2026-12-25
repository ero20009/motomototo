"use client";

/** React Bits "ShinyText" uyarlaması: metin üzerinde kayan ışık efekti. */
export default function ShinyText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return <span className={`shiny-text ${className}`}>{text}</span>;
}
