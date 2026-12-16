    h("section", { className: "wrap categories", id: "kategoriler" },
      h("div", { className: "section-mini-head" }, h("div", null, h("span", { className: "eyebrow dark" }, "TÜM ARAÇLAR"), h("h2", null, "Kategorileri ", h("em", null, "keşfedin"))), h("a", { className: "all-link", href: "#ilanlar", onClick: () => setCategory("Tümü") }, "Tümü ", h(ArrowRight, { size: 16 }))),
      h("div", { className: "category-grid" }, categories.map(({ name, detail, icon: Icon }) =>
        h("button", { type: "button", className: "category-card cursor-pointer text-left", key: name, onClick: () => { setCategory(name); setBrand("Tüm markalar"); document.getElementById("ilanlar")?.scrollIntoView({ behavior: "smooth" }); } },
          h("span", { className: "category-icon" }, h(Icon, { size: 22 })), h("b", null, name), h("small", null, detail)
        )
      ))
    ),
    visibleVitrin.length > 0 && h("section", { className: "wrap listings pb-0" },
      h("div", { className: "section-mini-head" }, h("div", null, h("span", { className: "eyebrow dark" }, "VİTRİN"), h("h2", null, "Günün ", h("em", null, "vitrini")))),
      h("div", { className: "car-grid" }, visibleVitrin.map((car) =>
        h("article", { className: "car-card cursor-pointer", key: "v-" + car.id, onClick: () => setSelectedCar(car) },
          h("div", { className: "car-image" }, h("img", { src: car.image, alt: car.brand + " " + car.model }), h("span", { className: "car-tag" }, "Vitrin")),
          h("div", { className: "car-info" }, h("div", { className: "car-brand" }, car.brand), h("h3", null, car.model), h("div", { className: "car-foot" }, h("b", null, displayPrice(car.price)), h("span", null, car.city)))
        )
      ))
    ),
    h("section", { className: "wrap listings", id: "ilanlar" },
      h("div", { className: "section-head" }, h("div", null, h("span", { className: "eyebrow dark" }, "İLANLAR"), h("h2", null, category === "Tümü" ? "Satılık Araç " : category + " ", h("em", null, "ilanları")))),
      h("div", { className: "listing-tools" }, h("span", null, filtered.length + " ilan"), h("div", null, h("button", { className: "currency", onClick: () => setCurrency(currency === "TL" ? "EUR" : "TL") }, currency, " ", h(ChevronDown, { size: 14 })))),
      h("div", { className: "listing-layout" },
        h("div", { className: "car-grid" }, filtered.map((car) => h("article", { className: "car-card cursor-pointer", key: car.id, onClick: () => setSelectedCar(car) },
          h("div", { className: "car-image" }, h("img", { src: car.image, alt: car.brand + " " + car.model }), h("span", { className: "car-tag" }, car.category || "İlan"), h("button", { className: "fav " + (favorites.includes(car.id) ? "saved" : ""), onClick: (e: any) => { e.stopPropagation(); toggleFav(car.id); } }, h(Heart, { size: 18, fill: favorites.includes(car.id) ? "currentColor" : "none" }))),
          h("div", { className: "car-info" }, h("div", { className: "car-brand" }, car.brand), h("h3", null, car.model), h("div", { className: "specs" }, h("span", null, h(CalendarDays, { size: 14 }), car.year), h("span", null, h(Gauge, { size: 14 }), car.km + " km")), h("div", { className: "specs second" }, h("span", null, h(Fuel, { size: 14 }), car.fuel), h("span", null, h(MapPin, { size: 14 }), car.city)), h("div", { className: "car-foot" }, h("b", null, displayPrice(car.price)), h("span", null, car.gear)))
        ))),
        h("aside", { className: "seller-card", id: "kurumsal" }, h("h3", null, "Aracınızı kolayca ", h("em", null, "satın.")), h("p", null, "Dakikalar içinde ilan yayınlayın."), h("button", { onClick: () => setShowPost(true), className: "seller-button" }, "Ücretsiz ilan ver ", h(ArrowRight, { size: 16 })))
      )
    ),
    h("section", { className: "wrap listings" },
      h("div", { className: "section-head" }, h("div", null, h("h2", null, "Türkiye ve Avrupa ", h("em", null, "Araç Pazaryeri")), h("p", null, "Motomototo ile otomobil, motosiklet ve ticari araç ilanlarını güvenle karşılaştırın ve ücretsiz ilan verin.")))
    ),
    h("footer", { id: "yardim" }, h("div", { className: "wrap footer-bottom" }, h("span", null, "© 2026 Motomototo. Tüm hakları saklıdır."), h("span", null, "Türkiye · TL / EUR"))),
    showAuth && h(AuthModal, { onClose: () => setShowAuth(false), onSuccess: setUser }),
    showPost && h(PostModal, { onClose: () => setShowPost(false), onAdded: (c: any) => setDbCars([c, ...dbCars]) }),
    selectedCar && h(DetailModal, { car: selectedCar, user, onClose: () => setSelectedCar(null), onDelete: (id: any) => setDbCars(dbCars.filter((x) => x.id !== id)) })
  );
}





