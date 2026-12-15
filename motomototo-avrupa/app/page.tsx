                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div style={{ background: "#fff", borderRadius: 12, padding: 20, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <strong>Yeni Vasıta İlanı Ver</strong>
              <button type="button" onClick={() => setModal(false)} style={{ border: "none", background: "none", cursor: "pointer" }}>Kapat</button>
            </div>
            <input placeholder="İlan Başlığı *" value={yeni.baslik} onChange={(e) => setYeni({ ...yeni, baslik: e.target.value })} style={inp} />
            <select value={yeni.kategori} onChange={(e) => setYeni({ ...yeni, kategori: e.target.value })} style={inp}>
              <option value="Otomobil">Otomobil</option>
              <option value="Motosiklet">Motosiklet</option>
              <option value="SUV & Pick-up">SUV & Pick-up</option>
              <option value="Ticari">Ticari</option>
            </select>
            <input placeholder="Marka *" value={yeni.marka} onChange={(e) => setYeni({ ...yeni, marka: e.target.value })} style={inp} />
            <input placeholder="Model" value={yeni.model} onChange={(e) => setYeni({ ...yeni, model: e.target.value })} style={inp} />
            <input placeholder="Şehir *" value={yeni.sehir} onChange={(e) => setYeni({ ...yeni, sehir: e.target.value })} style={inp} />
            <input type="number" placeholder="Model Yılı" value={yeni.yil} onChange={(e) => setYeni({ ...yeni, yil: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Kilometre (km)" value={yeni.km} onChange={(e) => setYeni({ ...yeni, km: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Fiyat (TL) *" value={yeni.fiyat} onChange={(e) => setYeni({ ...yeni, fiyat: Number(e.target.value) })} style={inp} />
            <input placeholder="Fotoğraf Linki (URL)" value={yeni.resim_url} onChange={(e) => setYeni({ ...yeni, resim_url: e.target.value })} style={inp} />
            <textarea rows={3} placeholder="Araç açıklaması..." value={yeni.aciklama} onChange={(e) => setYeni({ ...yeni, aciklama: e.target.value })} style={inp} />
            <button type="button" onClick={ekle} disabled={kayit} style={{ width: "100%", background: "#2563eb", color: "#fff", border: "none", padding: 12, borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>{kayit ? "Yayınlanıyor..." : "İlanı Yayınla"}</button>
          </div>
        </div>
      )}

      {detay && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div style={{ background: "#fff", borderRadius: 12, padding: 20, width: "100%", maxWidth: 460 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <strong>{detay.baslik}</strong>
              <button type="button" onClick={() => setDetay(null)} style={{ border: "none", background: "none", cursor: "pointer" }}>Kapat</button>
            </div>
            {detay.resim_url && <img src={detay.resim_url} alt={detay.baslik} style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 8, marginBottom: 12 }} />}
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1d4ed8", marginBottom: 10 }}>{Number(detay.fiyat).toLocaleString("tr-TR")} TL</div>
            <p><strong>Araç:</strong> {detay.marka} {detay.model} ({detay.yil || "-"})</p>
            <p><strong>KM / Şehir:</strong> {detay.km?.toLocaleString("tr-TR") || "-"} km • {detay.sehir}</p>
            <p>{detay.aciklama || "Açıklama girilmemiş."}</p>
          </div>
        </div>
      )}

      <footer style={{ background: "#0f172a", color: "#94a3b8", padding: "24px 20px", marginTop: 48, fontSize: 13 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <strong style={{ color: "#fff" }}>motomototo.com.tr — Güvenilir Vasıta İlan Platformu</strong>
          <span>Hakkımızda • Güvenli Alışveriş • İletişim</span>
        </div>
      </footer>
    </div>
  );
}
