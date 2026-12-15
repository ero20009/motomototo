"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

interface Ilan {
  id: number | string;
  baslik: string;
  marka: string;
  model?: string;
  yil?: number;
  km?: number;
  fiyat: number;
  para_birimi?: string;
  sehir: string;
  kategori?: string;
  aciklama?: string;
  resim_url?: string;
  created_at?: string;
}

export default function HomePage() {
  const [ilanlar, setIlanlar] = useState<Ilan[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);
  const [hata, setHata] = useState<string>("");

  const [aramaKelimesi, setAramaKelimesi] = useState<string>("");
  const [seciliKategori, setSeciliKategori] = useState<string>("Tümü");
  const [seciliMarka, setSeciliMarka] = useState<string>("");
  const [seciliSehir, setSeciliSehir] = useState<string>("");
  const [minFiyat, setMinFiyat] = useState<string>("");
  const [maxFiyat, setMaxFiyat] = useState<string>("");

  const [modalAcik, setModalAcik] = useState<boolean>(false);
  const [yeniIlan, setYeniIlan] = useState({
    baslik: "",
    marka: "",
    model: "",
    yil: new Date().getFullYear(),
    km: 0,
    fiyat: 0,
    sehir: "",
    kategori: "Otomobil",
    aciklama: "",
  });
  const [kaydediliyor, setKaydediliyor] = useState<boolean>(false);
  const [seciliIlan, setSeciliIlan] = useState<Ilan | null>(null);

  useEffect(() => {
    ilanlariGetir();
  }, []);

  async function ilanlariGetir() {
    setYukleniyor(true);
    setHata("");

    if (!supabase) {
      setHata(
        "Supabase bağlantı bilgileri (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY) Vercel ortam değişkenlerinde tanımlı değil."
      );
      setYukleniyor(false);
      return;
    }

    const { data, error } = await supabase
      .from("ilanlar")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setHata("İlanlar yüklenirken bir hata oluştu: " + error.message);
    } else {
      setIlanlar(data || []);
    }
    setYukleniyor(false);
  }

  async function ilanEkle(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    setKaydediliyor(true);
    const { error } = await supabase.from("ilanlar").insert([
      {
        baslik: yeniIlan.baslik,
        marka: yeniIlan.marka,
        model: yeniIlan.model,
        yil: Number(yeniIlan.yil),
        km: Number(yeniIlan.km),
        fiyat: Number(yeniIlan.fiyat),
        sehir: yeniIlan.sehir,
        kategori: yeniIlan.kategori,
        aciklama: yeniIlan.aciklama,
      },
    ]);

    setKaydediliyor(false);

    if (error) {
      alert("İlan eklenemedi: " + error.message);
    } else {
      setModalAcik(false);
      setYeniIlan({
        baslik: "",
        marka: "",
        model: "",
        yil: new Date().getFullYear(),
        km: 0,
        fiyat: 0,
        sehir: "",
        kategori: "Otomobil",
        aciklama: "",
      });
      ilanlariGetir();
    }
  }

  const filtrelenmisIlanlar = ilanlar.filter((ilan) => {
    const kelimeUyumu =
      !aramaKelimesi ||
      ilan.baslik?.toLowerCase().includes(aramaKelimesi.toLowerCase()) ||
      ilan.marka?.toLowerCase().includes(aramaKelimesi.toLowerCase()) ||
      ilan.model?.toLowerCase().includes(aramaKelimesi.toLowerCase());

    const kategoriUyumu =
      seciliKategori === "Tümü" || ilan.kategori === seciliKategori;

    const markaUyumu =
      !seciliMarka ||
      ilan.marka?.toLowerCase().includes(seciliMarka.toLowerCase());

    const sehirUyumu =
      !seciliSehir ||
      ilan.sehir?.toLowerCase().includes(seciliSehir.toLowerCase());

    const minUyumu = !minFiyat || Number(ilan.fiyat) >= Number(minFiyat);
    const maxUyumu = !maxFiyat || Number(ilan.fiyat) <= Number(maxFiyat);

    return (
      kelimeUyumu &&
      kategoriUyumu &&
      markaUyumu &&
      sehirUyumu &&
      minUyumu &&
      maxUyumu
    );
  });

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerContainer}>
          <div style={styles.logoArea}>
            <span style={styles.logoBadge}>motomototo</span>
            <span style={styles.logoSub}>Vasıta İlan Platformu</span>
          </div>

          <div style={styles.searchBarTop}>
            <input
              type="text"
              placeholder="Kelime, marka veya model ara..."
              value={aramaKelimesi}
              onChange={(e) => setAramaKelimesi(e.target.value)}
              style={styles.searchInputTop}
            />
          </div>

          <button
            onClick={() => setModalAcik(true)}
            style={styles.primaryButton}
          >
            + Ücretsiz İlan Ver
          </button>
        </div>
      </header>

      <main style={styles.mainContainer}>
        <aside style={styles.sidebar}>
          <h3 style={styles.sidebarTitle}>Kategoriler</h3>
          <ul style={styles.categoryList}>
            {["Tümü", "Otomobil", "Motosiklet", "SUV & Pick-up", "Ticari"].map(
              (kat) => (
                <li
                  key={kat}
                  onClick={() => setSeciliKategori(kat)}
                  style={{
                    ...styles.categoryItem,
                    backgroundColor:
                      seciliKategori === kat ? "#eef4ff" : "transparent",
                    color: seciliKategori === kat ? "#1d4ed8" : "#334155",
                    fontWeight: seciliKategori === kat ? 600 : 400,
                  }}
                >
                  {kat}
                </li>
              )
            )}
          </ul>

          <hr style={styles.divider} />

          <h3 style={styles.sidebarTitle}>Filtrele</h3>

          <label style={styles.label}>Marka</label>
          <input
            type="text"
            placeholder="Örn: BMW, Honda"
            value={seciliMarka}
            onChange={(e) => setSeciliMarka(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label}>Şehir</label>
          <input
            type="text"
            placeholder="Örn: İstanbul, Ankara"
            value={seciliSehir}
            onChange={(e) => setSeciliSehir(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label}>Fiyat Aralığı</label>
          <div style={styles.priceRow}>
            <input
              type="number"
              placeholder="Min"
              value={minFiyat}
              onChange={(e) => setMinFiyat(e.target.value)}
              style={styles.inputHalf}
            />
            <input
              type="number"
              placeholder="Max"
              value={maxFiyat}
              onChange={(e) => setMaxFiyat(e.target.value)}
              style={styles.inputHalf}
            />
          </div>

          <button
            onClick={() => {
              setAramaKelimesi("");
              setSeciliKategori("Tümü");
              setSeciliMarka("");
              setSeciliSehir("");
              setMinFiyat("");
              setMaxFiyat("");
            }}
            style={styles.resetButton}
          >
            Filtreleri Temizle
          </button>
        </aside>

        <section style={styles.contentArea}>
          <div style={styles.listHeader}>
            <h2 style={styles.listTitle}>
              Vitrin İlanları ({filtrelenmisIlanlar.length})
            </h2>
          </div>

          {hata && <div style={styles.errorBox}>{hata}</div>}

          {yukleniyor ? (
            <div style={styles.infoBox}>İlanlar yükleniyor...</div>
          ) : filtrelenmisIlanlar.length === 0 ? (
            <div style={styles.infoBox}>
              Aradığınız kriterlere uygun ilan bulunamadı. İlk ilanı siz
              ekleyebilirsiniz.
            </div>
          ) : (
            <div style={styles.grid}>
              {filtrelenmisIlanlar.map((ilan) => (
                <div
                  key={ilan.id}
                  onClick={() => setSeciliIlan(ilan)}
                  style={styles.card}
                >
                  <div style={styles.cardImagePlaceholder}>
                    {ilan.resim_url ? (
                      <img
                        src={ilan.resim_url}
                        alt={ilan.baslik}
                        style={styles.cardImage}
                      />
                    ) : (
                      <span>{ilan.marka || "Vasıta"}</span>
                    )}
                  </div>
                  <div style={styles.cardBody}>
                    <span style={styles.cardCategory}>
                      {ilan.kategori || "Otomobil"} • {ilan.sehir}
                    </span>
                    <h4 style={styles.cardTitle}>{ilan.baslik}</h4>
                    <p style={styles.cardMeta}>
                      {ilan.marka} {ilan.model}{" "}
                      {ilan.yil ? `• ${ilan.yil}` : ""}{" "}
                      {ilan.km ? `• ${ilan.km.toLocaleString("tr-TR")} km` : ""}
                    </p>
                    <div style={styles.cardPrice}>
                      {Number(ilan.fiyat).toLocaleString("tr-TR")}{" "}
                      {ilan.para_birimi || "TL"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {modalAcik && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0 }}>Yeni Vasıta İlanı Ver</h3>
              <button
                onClick={() => setModalAcik(false)}
                style={styles.closeBtn}
              >
                ✕
              </button>

