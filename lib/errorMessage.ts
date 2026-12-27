/** Hata nesnesinden okunur bir mesaj çıkarır (Supabase hataları düz nesnedir). */
export function describeError(err: unknown): string {
  let message = "";
  if (err instanceof Error) {
    message = err.message;
  } else if (err && typeof err === "object" && "message" in err) {
    const value = (err as { message?: unknown }).message;
    message = typeof value === "string" ? value : "";
  } else if (typeof err === "string") {
    message = err;
  }

  if (/row-level security/i.test(message)) {
    return "Bu işlem için yetkiniz yok. Lütfen çıkış yapıp tekrar giriş yapın.";
  }
  if (/duplicate key/i.test(message)) {
    return "Bu kayıt zaten var.";
  }
  return message.trim();
}
