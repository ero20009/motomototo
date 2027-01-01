"use client";
import Link from "next/link";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  Home,
  LogIn,
  MessageSquare,
  Send,
} from "lucide-react";
import { currencySign, formatPrice } from "@/lib/listings";
import { containsProfanity } from "@/lib/profanity";

type Conversation = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string | null;
  created_at?: string | null;
};

type ListingBrief = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  currency: string;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

function MessagesContent() {
  const searchParams = useSearchParams();
  const targetListingId = searchParams.get("listingId");

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [listings, setListings] = useState<Record<string, ListingBrief>>({});
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  /* Sohbet değişince önceki sohbetin mesajları görünmesin */
  const activeConvId = activeConv?.id;
  const visibleMessages = useMemo(
    () => (activeConvId ? messages.filter((m) => m.conversation_id === activeConvId) : []),
    [messages, activeConvId]
  );
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const knownConvIds = useRef<Set<string>>(new Set());

  /* Okunmamış mesaj takibi (sohbet başına) */
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [chatReadAt, setChatReadAt] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem("motomototo:chat-read");
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const markConvRead = useCallback((convId: string) => {
    const now = new Date().toISOString();
    setChatReadAt((prev) => {
      const next = { ...prev, [convId]: now };
      try {
        window.localStorage.setItem("motomototo:chat-read", JSON.stringify(next));
      } catch {
        /* depolama kapalıysa sessizce geç */
      }
      return next;
    });
  }, []);

  const unreadByConv = useMemo(() => {
    const map: Record<string, number> = {};
    allMessages.forEach((m) => {
      if (m.sender_id === userId) return;
      if (m.conversation_id === activeConv?.id) return;
      const readAt = chatReadAt[m.conversation_id];
      const readTime = readAt ? new Date(readAt).getTime() : 0;
      if (new Date(m.created_at).getTime() > readTime) {
        map[m.conversation_id] = (map[m.conversation_id] || 0) + 1;
      }
    });
    return map;
  }, [allMessages, chatReadAt, userId, activeConv?.id]);

  const totalUnread = useMemo(
    () => Object.values(unreadByConv).reduce((a, b) => a + b, 0),
    [unreadByConv]
  );

  /* Okunmamış mesaj sayısını sekme başlığında göster */
  useEffect(() => {
    const base = "Mesajlarım | Motomototo";
    document.title = totalUnread > 0 ? `(${totalUnread}) ${base}` : base;
    return () => {
      document.title = base;
    };
  }, [totalUnread]);

  const loadListingBriefs = useCallback(async (list: Conversation[]) => {
    const ids = Array.from(new Set(list.map((c) => c.listing_id).filter(Boolean)));
    if (ids.length === 0) return;
    const { data } = await supabase
      .from("listings")
      .select("id, brand, model, year, price, currency")
      .in("id", ids);
    if (data) {
      const map: Record<string, ListingBrief> = {};
      (data as ListingBrief[]).forEach((l) => (map[l.id] = l));
      setListings(map);
    }
  }, []);

  const reloadConversations = useCallback(async () => {
    const { data } = await supabase
      .from("conversations")
      .select("*")
      .order("last_message_at", { ascending: false, nullsFirst: false });
    if (!data) return;
    const list = data as Conversation[];
    knownConvIds.current = new Set(list.map((c) => c.id));
    setConversations(list);
    await loadListingBriefs(list);
    const ids = list.map((c) => c.id);
    if (ids.length > 0) {
      const { data: msgs } = await supabase
        .from("messages")
        .select("*")
        .in("conversation_id", ids)
        .order("created_at", { ascending: true })
        .limit(500);
      if (msgs) setAllMessages(msgs as Message[]);
    }
  }, [loadListingBriefs]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoading(true);
      setNotice(null);
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);

      /* İlan detayından "Mesaj gönder" ile gelindiyse sohbeti aç veya bul */
      if (targetListingId) {
        const { data: listing } = await supabase
          .from("listings")
          .select("id, user_id, organization_id")
          .eq("id", targetListingId)
          .maybeSingle();

        if (listing && listing.user_id !== user.id) {
          await supabase.from("conversations").upsert(
            {
              listing_id: listing.id,
              buyer_id: user.id,
              seller_id: listing.user_id,
              organization_id: listing.organization_id || null,
            },
            { onConflict: "listing_id,buyer_id" }
          );
        }
      }

      const { data: convList, error: convErr } = await supabase
        .from("conversations")
        .select("*")
        .order("last_message_at", { ascending: false, nullsFirst: false });
      if (cancelled) return;

      if (convErr) {
        setNotice("Konuşmalar yüklenemedi. Lütfen tekrar deneyin.");
        setLoading(false);
        return;
      }

      const list = (convList as Conversation[]) || [];
      knownConvIds.current = new Set(list.map((c) => c.id));
      setConversations(list);
      await loadListingBriefs(list);

      const initConvIds = list.map((c) => c.id);
      if (initConvIds.length > 0) {
        const { data: initMsgs } = await supabase
          .from("messages")
          .select("*")
          .in("conversation_id", initConvIds)
          .order("created_at", { ascending: true })
          .limit(500);
        if (!cancelled && initMsgs) setAllMessages(initMsgs as Message[]);
      }

      if (targetListingId) {
        const found = list.find((c) => c.listing_id === targetListingId);
        if (found) {
          setActiveConv(found);
          markConvRead(found.id);
        } else setNotice("Bu ilan için sohbet başlatılamadı.");
      } else if (list.length > 0) {
        setActiveConv(list[0]);
        markConvRead(list[0].id);
      }
      setLoading(false);
    }

    init();
    return () => { cancelled = true; };
  }, [targetListingId, loadListingBriefs, markConvRead]);

  /* Karşı taraf yeni sohbet açınca veya başka sohbete mesaj yazınca listeyi canlı güncelle */
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`conv-list-${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const incoming = payload.new as Message;
          setAllMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
          if (!knownConvIds.current.has(incoming.conversation_id)) {
            reloadConversations();
            return;
          }
          setConversations((prev) => {
            const idx = prev.findIndex((c) => c.id === incoming.conversation_id);
            if (idx === -1) return prev;
            const updated = { ...prev[idx], last_message_at: incoming.created_at };
            return [updated, ...prev.filter((_, i) => i !== idx)];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, reloadConversations]);

  /* Seçili sohbetin mesajlarını yükle + yeni mesajları canlı dinle */
  useEffect(() => {
    if (!activeConv) return;
    let cancelled = false;
    async function fetchMessages() {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", activeConv!.id)
        .order("created_at", { ascending: true });
      if (!cancelled && data) setMessages(data as Message[]);
    }
    fetchMessages();

    const channel = supabase
      .channel(`chat-${activeConv.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeConv.id}`,
        },
        (payload) => {
          const incoming = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
          setAllMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
          if (activeConv && incoming.conversation_id === activeConv.id) {
            markConvRead(activeConv.id);
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [activeConv, markConvRead]);

  /* Aktif sohbet değişince adres çubuğundaki listingId güncellensin */
  useEffect(() => {
    if (!activeConv) return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("listingId") === activeConv.listing_id) return;
      url.searchParams.set("listingId", activeConv.listing_id);
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* sessizce geç */
    }
  }, [activeConv]);

  /* Aktif sohbetin karşı tarafı engellenmiş mi kontrol et */
  useEffect(() => {
    if (!activeConv || !userId) {
      const t = setTimeout(() => setBlocked(false), 0);
      return () => clearTimeout(t);
    }
    const partnerId = activeConv.buyer_id === userId ? activeConv.seller_id : activeConv.buyer_id;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("user_blocks")
        .select("id")
        .or(`and(blocker_id.eq.${userId},blocked_id.eq.${partnerId}),and(blocker_id.eq.${partnerId},blocked_id.eq.${userId})`)
        .limit(1);
      if (!cancelled) setBlocked(!!(data && data.length > 0));
    })();
    return () => { cancelled = true; };
  }, [activeConv, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleMessages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || !activeConv || !userId || sending) return;
    if (blocked) {
      setNotice("Bu kullanıcı engellendi. Mesaj gönderilemez.");
      return;
    }
    setSending(true);
    setNewMessage("");
    if (containsProfanity(text)) {
      setNotice("Mesajınız uygunsuz ifade içerebilir. Lütfen düzenleyin.");
      setNewMessage(text);
      setSending(false);
      return;
    }

    const { data: inserted, error } = await supabase
      .from("messages")
      .insert([{ conversation_id: activeConv.id, sender_id: userId, content: text }])
      .select()
      .single();

    if (error) {
      setNotice("Mesaj gönderilemedi. Lütfen tekrar deneyin.");
      setNewMessage(text);
    } else if (inserted) {
      setNotice(null);
      setMessages((prev) =>
        prev.some((m) => m.id === inserted.id) ? prev : [...prev, inserted as Message]
      );
      setAllMessages((prev) =>
        prev.some((m) => m.id === inserted.id) ? prev : [...prev, inserted as Message]
      );
      if (activeConv) markConvRead(activeConv.id);
      await supabase
        .from("conversations")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", activeConv.id);

      /* Alıcıya e-posta bildirimi (Resend) */
      const recipientId =
        activeConv.buyer_id === userId ? activeConv.seller_id : activeConv.buyer_id;
      if (recipientId && recipientId !== userId) {
        supabase
          .rpc("get_user_email", { p_user_id: recipientId })
          .then(({ data: email }) => {
            if (typeof email === "string" && email) {
              fetch("/api/notify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  to: email,
                  subject: "Motomototo: Yeni mesajınız var",
                  html: `<p>Merhaba,</p><p>Motomototo'da size yeni bir mesaj geldi:</p><blockquote>${text}</blockquote><p><a href="https://motomototo.com.tr/mesajlar">Mesajları görüntüle</a></p>`,
                }),
              }).catch(() => {});
            }
          });
      }
    }
    setSending(false);
  };

  const handleBlockAndReport = async (messageId: string, partnerId: string) => {
    if (!userId || blocking) return;
    if (!window.confirm("Bu kullanıcıyı engelleyip mesajı yöneticiye şikayet etmek istiyor musunuz?")) return;
    setBlocking(true);
    try {
      await supabase.from("message_reports").insert({
        message_id: messageId,
        reporter_id: userId,
        reported_user_id: partnerId,
        reason: "profanity",
        details: "Kullanıcı tarafından engellendi ve şikayet edildi.",
      });
      await supabase.from("user_blocks").upsert(
        { blocker_id: userId, blocked_id: partnerId },
        { onConflict: "blocker_id,blocked_id" }
      );
      // Karşılıklı engelleme: karşı taraf da engellesin
      await supabase.from("user_blocks").upsert(
        { blocker_id: partnerId, blocked_id: userId },
        { onConflict: "blocker_id,blocked_id" }
      );
      setBlocked(true);
      setNotice("Kullanıcı engellendi ve mesaj yöneticiye şikayet edildi.");
    } catch {
      setNotice("İşlem başarısız. Lütfen tekrar deneyin.");
    } finally {
      setBlocking(false);
    }
  };

  if (loading) {
    return <div className="msj-state">Mesaj kutusu yükleniyor...</div>;
  }

  if (!userId) {
    return (
      <div className="msj-state">
        <span className="msj-state-icon"><MessageSquare size={30} /></span>
        <h1>Mesajlarınızı görmek için giriş yapın</h1>
        <p>Alıcı ve satıcılarla güvenle yazışmak için oturum açın.</p>
        <div className="msj-state-actions">
          <a href="/giris" className="vd-btn primary"><LogIn size={17} /> Giriş yap</a>
          <Link href="/" className="vd-btn secondary"><Home size={17} /> Ana sayfa</Link>
        </div>
      </div>
    );
  }

  const activeListing = activeConv ? listings[activeConv.listing_id] : undefined;

  return (
    <main className="msj-page">
      <header className="msj-top">
        <div className="msj-top-inner">
          <Link href="/" className="msj-home"><ChevronLeft size={16} /> Ana sayfa</Link>
          <div className="msj-title">
            <MessageSquare size={19} /> Mesajlarım
          </div>
          <span className="msj-top-count">{conversations.length} konuşma</span>
        </div>
      </header>

      {notice && <div className="msj-notice" role="status">{notice}</div>}

      <div className="msj-shell">
        <aside className="msj-list" aria-label="Konuşmalar">
          {conversations.length === 0 ? (
            <p className="msj-list-empty">
              Henüz bir konuşmanız yok. Bir ilan sayfasından &quot;Mesaj gönder&quot; ile başlayın.
            </p>
          ) : (
            conversations.map((c) => {
              const l = listings[c.listing_id];
              const isBuyer = c.buyer_id === userId;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`msj-conv${activeConv?.id === c.id ? " active" : ""}`}
                  onClick={() => {
                    setActiveConv(c);
                    markConvRead(c.id);
                  }}
                >
                  <span className="msj-conv-role">{isBuyer ? "Alıcı" : "Satıcı"}</span>
                  <strong>
                    {l ? `${l.year} ${l.brand} ${l.model}` : "İlan"}
                  </strong>
                  <small>
                    {isBuyer ? "Satıcı" : "Alıcı"} · {l ? formatPrice(l.price, l.currency) : "-"}
                  </small>
                  {(unreadByConv[c.id] || 0) > 0 && (
                    <span className="msj-conv-badge">{unreadByConv[c.id]}</span>
                  )}
                </button>
              );
            })
          )}
        </aside>

        <section className="msj-chat" aria-label="Sohbet">
          {activeConv ? (
            <>
              <div className="msj-chat-head">
                {activeListing ? (
                  <a href={`/ilan/${activeListing.id}`}>
                    <strong>{activeListing.year} {activeListing.brand} {activeListing.model}</strong>
                    <span>
                      {Number(activeListing.price).toLocaleString("tr-TR")} {currencySign(activeListing.currency)}
                    </span>
                  </a>
                ) : (
                  <strong>İlan sohbeti</strong>
                )}
                <Link href="/#ilanlar" className="msj-back-link">İlanlara dön</Link>
              </div>

              <div className="msj-messages">
                {visibleMessages.length === 0 ? (
                  <p className="msj-messages-empty">
                    Satıcıya araç durumu, ekspertiz veya takas hakkında ilk mesajınızı gönderin.
                  </p>
                ) : (
                  visibleMessages.map((m) => {
                    const mine = m.sender_id === userId;
                    const profane = !mine && containsProfanity(m.content);
                    const partnerId = activeConv ? (activeConv.buyer_id === userId ? activeConv.seller_id : activeConv.buyer_id) : "";
                    return (
                      <div key={m.id} className={`msj-row${mine ? " mine" : ""}`}>
                        <div className="msj-bubble">
                          {profane && (
                            <p className="msj-warn">⚠️ Bu mesaj uygunsuz ifade içerebilir.</p>
                          )}
                          <p>{m.content}</p>
                          <time>
                            {new Date(m.created_at).toLocaleTimeString("tr-TR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </time>
                          {!mine && !blocked && (
                            <button
                              type="button"
                              className="msj-report-btn"
                              disabled={blocking}
                              onClick={() => handleBlockAndReport(m.id, partnerId)}
                            >
                              Şikayet et / Engelle
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {blocked && (
                <div className="msj-notice" role="status">
                  Bu kullanıcı engellendi. Mesaj gönderilemez.
                </div>
              )}
              <form className="msj-form" onSubmit={handleSend}>
                <input
                  type="text"
                  placeholder={blocked ? "Engellenen kullanıcıya mesaj gönderilemez" : "Mesajınızı yazın..."}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  aria-label="Mesaj"
                  disabled={blocked}
                />
                <button type="submit" disabled={sending || blocked || !newMessage.trim()}>
                  <Send size={15} /> Gönder
                </button>
              </form>
            </>
          ) : (
            <div className="msj-chat-empty">
              <MessageSquare size={28} />
              <p>Yazışmayı görüntülemek için soldan bir konuşma seçin veya bir ilandan mesaj başlatın.</p>
                             <Link href="/#ilanlar" className="vd-btn secondary"><ArrowLeft size={15} /> İlanlara göz at</Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="msj-state">Yükleniyor...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
