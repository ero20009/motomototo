"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { createClient } from "@supabase/supabase-js";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Send, MessageSquare, ArrowLeft } from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

function MessagesContent() {
  const searchParams = useSearchParams();
  const targetListingId = searchParams.get("listingId");

  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    initMessaging();
  }, [targetListingId]);

  // Seçili konuşma değiştiğinde mesajları yükle ve Realtime dinleyiciyi başlat
  useEffect(() => {
    if (!activeConv) return;
    fetchMessages(activeConv.id);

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
          setMessages((prev) => {
            if (prev.some((m) => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConv?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function initMessaging() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setUserId(user.id);

    // Eğer ilan detayından "Mesaj Gönder" diyerek gelindiyse konuşma odası aç/bul
    if (targetListingId) {
      const { data: listing } = await supabase
        .from("listings")
        .select("id, user_id, organization_id")
        .eq("id", targetListingId)
        .single();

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

    // Kullanıcının tüm konuşmalarını getir
    const { data: convList } = await supabase
      .from("conversations")
      .select(`
        id, listing_id, buyer_id, seller_id, last_message_at,
        listings ( brand, model, year, price, currency ),
        buyer:profiles!conversations_buyer_id_fkey ( full_name ),
        seller:profiles!conversations_seller_id_fkey ( full_name ),
        organizations ( name )
      `)
      .order("last_message_at", { ascending: false });

    if (convList) {
      setConversations(convList);
      if (targetListingId) {
        const found = convList.find((c) => c.listing_id === targetListingId);
        if (found) setActiveConv(found);
      } else if (convList.length > 0 && !activeConv) {
        setActiveConv(convList[0]);
      }
    }
    setLoading(false);
  }

  async function fetchMessages(convId: string) {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data);
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv || !userId) return;

    const text = newMessage.trim();
    setNewMessage("");

    const { error } = await supabase.from("messages").insert([
      {
        conversation_id: activeConv.id,
        sender_id: userId,
        content: text,
      },
    ]);

    if (!error) {
      await supabase
        .from("conversations")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", activeConv.id);
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto py-20 px-4 text-center text-slate-400">Mesaj kutusu yükleniyor...</div>;
  }

  if (!userId) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center">
        <h2 className="text-2xl font-bold mb-2">Mesajlarınızı Görmek İçin Giriş Yapın</h2>
        <p className="text-slate-400 text-sm mb-6">Alıcı ve satıcılarla güvenli yazışmak için oturum açmalısınız.</p>
        <Link href="/" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="text-blue-400" size={24} />
          <h1 className="text-2xl font-extrabold text-white">Mesajlarım</h1>
        </div>
        <Link href="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
          <ArrowLeft size={14} /> Ana Sayfa
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden min-h-[540px]">
        {/* SOL KOLON: KONUŞMA LİSTESİ */}
        <div className="border-r border-slate-800 bg-slate-950/50 overflow-y-auto max-h-[600px]">
          {conversations.length === 0 ? (
            <p className="text-xs text-slate-400 text-center p-8">Henüz aktif bir mesajlaşmanız bulunmuyor.</p>
          ) : (
            conversations.map((c) => {
              const isBuyer = c.buyer_id === userId;
              const counterpartName = isBuyer
                ? c.organizations?.name || c.seller?.full_name || "Satıcı"
                : c.buyer?.full_name || "Alıcı";

              return (
                <button
                  key={c.id}
                  onClick={() => setActiveConv(c)}
                  className={`w-full text-left p-4 border-b border-slate-800/70 transition ${
                    activeConv?.id === c.id ? "bg-blue-950/40 border-l-4 border-l-blue-500" : "hover:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <strong className="text-sm text-white truncate">{counterpartName}</strong>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {isBuyer ? "Alıcı" : "Satıcı"}
                    </span>
                  </div>
                  <p className="text-xs text-blue-400 truncate">
                    {c.listings?.year} {c.listings?.brand} {c.listings?.model}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* SAĞ 2 KOLON: AKTİF SOHBET PENCERESİ */}
        <div className="md:col-span-2 flex flex-col justify-between bg-slate-900/30">
          {activeConv ? (
            <>
              {/* Sohbet Üst Bilgisi */}
              <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div>
                  <Link href={`/ilan/${activeConv.listing_id}`} className="text-sm font-bold text-white hover:text-blue-400">
                    {activeConv.listings?.year} {activeConv.listings?.brand} {activeConv.listings?.model} →
                  </Link>
                  <span className="block text-xs text-slate-400">
                    {Number(activeConv.listings?.price || 0).toLocaleString("tr-TR")}{" "}
                    {activeConv.listings?.currency === "EUR" ? "€" : "₺"}
                  </span>
                </div>
              </div>

              {/* Mesaj Akışı */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center my-12">
                    Satıcıya araç durumu, ekspertiz veya takas hakkında ilk mesajınızı gönderin.
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.sender_id === userId;
                    return (
                      <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                            isMine
                              ? "bg-blue-600 text-white rounded-br-none"
                              : "bg-slate-800 text-slate-100 rounded-bl-none"
                          }`}
                        >
                          <p>{m.content}</p>
                          <span className="block text-[10px] opacity-60 mt-1 text-right">
                            {new Date(m.created_at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Mesaj Yazma Kutusu */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950/70 flex gap-2">
                <input
                  type="text"
                  placeholder="Mesajınızı yazın..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5"
                >
                  <Send size={15} /> Gönder
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm p-8">
              Yazışmayı görüntülemek için soldan bir konuşma seçin veya bir ilandan mesaj başlatın.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Yükleniyor...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
