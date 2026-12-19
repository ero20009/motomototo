export type Car = {
  id: number;
  brand: string;
  model: string;
  year: number;
  km: number;
  fuel: string;
  gear: string;
  city: string;
  price: number; // TL
  image: string;
  tag: string;
};

// Not: Bu liste tasarım örneğidir. Canlı ilan sistemi bağlandığında veritabanından gelecek.
// Görselleri /public altına taşıyıp "/ilanlar/bmw-320i.jpg" gibi yerel yollarla kullanmak en hızlı seçenektir.
const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

export const cars: Car[] = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: 42500, fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: 2485000, image: img("photo-1555215695-3004980ad54e"), tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: 58000, fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: 2675000, image: img("photo-1618843479313-40f8afb4b4d8"), tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: 76200, fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: 1895000, image: img("photo-1606664515524-ed2f786a0bd6"), tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: 19800, fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: 2350000, image: img("photo-1519641471654-76ce0107ad1b"), tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: 35000, fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: 3150000, image: img("photo-1563720223185-11003d516935"), tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: 12400, fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: 1675000, image: img("photo-1621007947382-bb3c3994e3fb"), tag: "Öne çıkan" },
];

export const ALL_BRANDS = "Tüm markalar";
export const ALL_CITIES = "Tüm şehirler";

export const BRANDS = [ALL_BRANDS, ...Array.from(new Set(cars.map((c) => c.brand)))];
export const CITIES = [ALL_CITIES, ...Array.from(new Set(cars.map((c) => c.city)))];
