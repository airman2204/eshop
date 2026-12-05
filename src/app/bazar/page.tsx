'use client';

import { useEffect, useMemo, useState } from 'react';
import { getActiveProducts } from '@/lib/products';
import type { Product } from '@/types';
import { Printer, Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface CuratedComboSpec {
  id: string;
  section: 'Sets por Fragancia' | 'Hogar y Auto' | 'Temáticos y Cuidado Personal';
  title: string;
  subtitle: string;
  comboPrice: number;
  regularPriceFallback: number;
  itemMatchers: { label: string; priceFallback: number; keywords: string[] }[];
}

const CURATED_COMBOS: CuratedComboSpec[] = [
  // 1. Sets por Fragancia
  {
    id: 'set-jcb',
    section: 'Sets por Fragancia',
    title: 'Dúo Japanese Cherry Blossom',
    subtitle: 'Bruma Corporal + Gel Antibacterial',
    comboPrice: 549,
    regularPriceFallback: 608,
    itemMatchers: [
      { label: 'Bruma Japanese Cherry Blossom', priceFallback: 549, keywords: ['bruma', 'japanese cherry'] },
      { label: 'Gel Japanese Cherry Blossom', priceFallback: 59, keywords: ['gel', 'japanese cherry'] },
    ],
  },
  {
    id: 'set-into-the-night',
    section: 'Sets por Fragancia',
    title: 'Dúo Into the Night',
    subtitle: 'Bruma Corporal + Gel Antibacterial',
    comboPrice: 399,
    regularPriceFallback: 448,
    itemMatchers: [
      { label: 'Bruma Into the Night', priceFallback: 389, keywords: ['bruma', 'into the night'] },
      { label: 'Gel Into the Night', priceFallback: 59, keywords: ['gel', 'into the night'] },
    ],
  },
  {
    id: 'set-champagne-toast',
    section: 'Sets por Fragancia',
    title: 'Dúo Champagne Toast (Viaje)',
    subtitle: 'Bruma Viaje + Crema Viaje',
    comboPrice: 375,
    regularPriceFallback: 418,
    itemMatchers: [
      { label: 'Bruma Viaje Champagne Toast', priceFallback: 219, keywords: ['bruma', 'champagne toast'] },
      { label: 'Crema Viaje Champagne Toast', priceFallback: 199, keywords: ['crema', 'champagne toast'] },
    ],
  },
  {
    id: 'set-warm-vanilla',
    section: 'Sets por Fragancia',
    title: 'Set Warm Vanilla Sugar',
    subtitle: 'Bruma Viaje + Crema Viaje + Gel',
    comboPrice: 435,
    regularPriceFallback: 483,
    itemMatchers: [
      { label: 'Bruma Viaje Warm Vanilla Sugar', priceFallback: 219, keywords: ['bruma', 'warm vanilla'] },
      { label: 'Crema Viaje Warm Vanilla Sugar', priceFallback: 199, keywords: ['crema', 'warm vanilla'] },
      { label: 'Gel Warm Vanilla Sugar', priceFallback: 65, keywords: ['gel', 'warm vanilla'] },
    ],
  },
  {
    id: 'set-thousand-wishes',
    section: 'Sets por Fragancia',
    title: 'Set A Thousand Wishes',
    subtitle: 'Crema Viaje + Bruma Viaje + Gel',
    comboPrice: 525,
    regularPriceFallback: 585,
    itemMatchers: [
      { label: 'Crema Viaje A Thousand Wishes', priceFallback: 270, keywords: ['crema', 'thousand wishes'] },
      { label: 'Bruma Viaje A Thousand Wishes', priceFallback: 250, keywords: ['bruma', 'thousand wishes'] },
      { label: 'Gel A Thousand Wishes', priceFallback: 65, keywords: ['gel', 'thousand wishes'] },
    ],
  },
  {
    id: 'set-midnight-rouge',
    section: 'Sets por Fragancia',
    title: 'Set Midnight Rouge',
    subtitle: 'Bruma Viaje + Crema Viaje + Gel',
    comboPrice: 425,
    regularPriceFallback: 477,
    itemMatchers: [
      { label: 'Bruma Viaje Midnight Rouge', priceFallback: 219, keywords: ['bruma', 'midnight rouge'] },
      { label: 'Crema Viaje Midnight Rouge', priceFallback: 199, keywords: ['crema', 'midnight rouge'] },
      { label: 'Gel Midnight Rouge', priceFallback: 59, keywords: ['gel', 'midnight rouge'] },
    ],
  },
  {
    id: 'set-eucalyptus',
    section: 'Sets por Fragancia',
    title: 'Set Eucalyptus Spearmint',
    subtitle: 'Crema Viaje + Jabón de Ducha Viaje + Gel',
    comboPrice: 499,
    regularPriceFallback: 565,
    itemMatchers: [
      { label: 'Crema Viaje Eucalyptus Spearmint', priceFallback: 250, keywords: ['crema', 'eucalyptus'] },
      { label: 'Jabón Ducha Eucalyptus Spearmint', priceFallback: 250, keywords: ['jab', 'eucalyptus'] },
      { label: 'Gel Eucalyptus Spearmint', priceFallback: 65, keywords: ['gel', 'eucalyptus'] },
    ],
  },

  // 2. Hogar y Auto
  {
    id: 'hogar-invierno',
    section: 'Hogar y Auto',
    title: 'Ambiente Cálido de Invierno',
    subtitle: 'Vela 3 Mechas + Repuesto Pared + Difusor Gray Flare',
    comboPrice: 1075,
    regularPriceFallback: 1187,
    itemMatchers: [
      { label: 'Vela Hot Cocoa & Cream', priceFallback: 599, keywords: ['vela', 'hot cocoa'] },
      { label: 'Repuesto Pared Hot Cocoa & Cream', priceFallback: 389, keywords: ['repuesto', 'pared', 'hot cocoa'] },
      { label: 'Difusor Pared Gray Flare', priceFallback: 199, keywords: ['difusor', 'gray flare'] },
    ],
  },
  {
    id: 'hogar-bosque',
    section: 'Hogar y Auto',
    title: 'Bosque Fresco',
    subtitle: 'Vela 1 Mecha + Repuesto Pared Tree Farm',
    comboPrice: 720,
    regularPriceFallback: 788,
    itemMatchers: [
      { label: 'Vela Tree Farm', priceFallback: 399, keywords: ['vela', 'tree farm'] },
      { label: 'Repuesto Pared Tree Farm', priceFallback: 389, keywords: ['repuesto', 'tree farm'] },
    ],
  },
  {
    id: 'hogar-navidad',
    section: 'Hogar y Auto',
    title: 'Navidad Clásica',
    subtitle: 'Vela 1 Mecha + Repuesto Auto Tis The Season',
    comboPrice: 485,
    regularPriceFallback: 528,
    itemMatchers: [
      { label: 'Vela Tis The Season', priceFallback: 399, keywords: ['vela', 'tis the season'] },
      { label: 'Repuesto Auto Tis The Season', priceFallback: 129, keywords: ['auto', 'tis the season'] },
    ],
  },
  {
    id: 'hogar-otono',
    section: 'Hogar y Auto',
    title: 'Dulce Otoño',
    subtitle: 'Vela Cinnamon Pinecone + Repuesto Auto Pumpkin & Spice',
    comboPrice: 485,
    regularPriceFallback: 528,
    itemMatchers: [
      { label: 'Vela Cinnamon Pinecone', priceFallback: 399, keywords: ['vela', 'cinnamon pinecone'] },
      { label: 'Repuesto Auto Farmhouse Pumpkin', priceFallback: 129, keywords: ['auto', 'pumpkin'] },
    ],
  },
  {
    id: 'auto-mahogany',
    section: 'Hogar y Auto',
    title: 'Mahogany Teakwood para Auto',
    subtitle: 'Repuesto Auto + Difusor Piedras Negras',
    comboPrice: 345,
    regularPriceFallback: 378,
    itemMatchers: [
      { label: 'Repuesto Auto Mahogany Teakwood', priceFallback: 129, keywords: ['auto', 'mahogany'] },
      { label: 'Difusor Auto Piedras Negras', priceFallback: 249, keywords: ['difusor', 'piedras negras'] },
    ],
  },
  {
    id: 'auto-elegante',
    section: 'Hogar y Auto',
    title: 'Auto Elegante',
    subtitle: 'Repuesto Book Loft + Difusor Leather Stitched',
    comboPrice: 345,
    regularPriceFallback: 378,
    itemMatchers: [
      { label: 'Repuesto Auto Book Loft', priceFallback: 129, keywords: ['auto', 'book loft'] },
      { label: 'Difusor Auto Leather Stitched', priceFallback: 249, keywords: ['difusor', 'leather stitched'] },
    ],
  },
  {
    id: 'auto-calabaza',
    section: 'Hogar y Auto',
    title: 'Especias de Calabaza',
    subtitle: 'Repuesto Pumpkin Apple + Difusor Paisaje Invernal',
    comboPrice: 455,
    regularPriceFallback: 498,
    itemMatchers: [
      { label: 'Repuesto Auto Pumpkin Apple', priceFallback: 129, keywords: ['auto', 'pumpkin apple'] },
      { label: 'Difusor Auto Paisaje Invernal', priceFallback: 369, keywords: ['difusor', 'paisaje invernal'] },
    ],
  },
  {
    id: 'auto-cosecha',
    section: 'Hogar y Auto',
    title: 'Aromas de Cosecha',
    subtitle: 'Repuesto Leaves + Difusor Hojas',
    comboPrice: 390,
    regularPriceFallback: 428,
    itemMatchers: [
      { label: 'Repuesto Auto Leaves', priceFallback: 129, keywords: ['auto', 'leaves'] },
      { label: 'Difusor Auto Hojas', priceFallback: 299, keywords: ['difusor', 'hojas'] },
    ],
  },

  // 3. Temáticos y Cuidado Personal
  {
    id: 'tema-spa-relax',
    section: 'Temáticos y Cuidado Personal',
    title: 'Spa Relajante en Casa',
    subtitle: 'Vela + Jabón de Ducha Viaje + Gel Eucalyptus',
    comboPrice: 660,
    regularPriceFallback: 714,
    itemMatchers: [
      { label: 'Vela Eucalyptus Spearmint', priceFallback: 399, keywords: ['vela', 'eucalyptus'] },
      { label: 'Jabón Ducha Eucalyptus Spearmint', priceFallback: 250, keywords: ['jab', 'eucalyptus'] },
      { label: 'Gel Eucalyptus Spearmint', priceFallback: 65, keywords: ['gel', 'eucalyptus'] },
    ],
  },
  {
    id: 'tema-dulce-tentacion',
    section: 'Temáticos y Cuidado Personal',
    title: 'Dulce Tentación',
    subtitle: 'Vela 3 Mechas + Gel + Bruma Viaje',
    comboPrice: 799,
    regularPriceFallback: 877,
    itemMatchers: [
      { label: 'Vela Marshmallow Fireside', priceFallback: 599, keywords: ['vela', 'marshmallow fireside'] },
      { label: 'Gel Marshmallow Pumpkin Latte', priceFallback: 59, keywords: ['gel', 'marshmallow'] },
      { label: 'Bruma Viaje Warm Vanilla Sugar', priceFallback: 219, keywords: ['bruma', 'warm vanilla'] },
    ],
  },
  {
    id: 'tema-frescor-floral',
    section: 'Temáticos y Cuidado Personal',
    title: 'Frescor Floral',
    subtitle: 'Bruma Grande + Crema Manos Holler + Gel',
    comboPrice: 760,
    regularPriceFallback: 828,
    itemMatchers: [
      { label: 'Bruma Japanese Cherry Blossom', priceFallback: 549, keywords: ['bruma', 'japanese cherry'] },
      { label: 'Crema Manos Sweet Cherry', priceFallback: 220, keywords: ['manos', 'sweet cherry'] },
      { label: 'Gel Japanese Cherry Blossom', priceFallback: 59, keywords: ['gel', 'japanese cherry'] },
    ],
  },
  {
    id: 'tema-manos-bolsillo',
    section: 'Temáticos y Cuidado Personal',
    title: 'Cuidado Manos y Bolsillo',
    subtitle: 'Crema Manos + Gel + Porta Gel Prairie Goose',
    comboPrice: 435,
    regularPriceFallback: 477,
    itemMatchers: [
      { label: 'Crema Manos Platinum', priceFallback: 199, keywords: ['manos', 'platinum'] },
      { label: 'Gel Into The Night', priceFallback: 59, keywords: ['gel', 'into the night'] },
      { label: 'Porta Gel Prairie Goose', priceFallback: 219, keywords: ['prairie goose'] },
    ],
  },
  {
    id: 'tema-vs-velvet',
    section: 'Temáticos y Cuidado Personal',
    title: "Cuidado Corporal Victoria's Secret",
    subtitle: 'Crema + Bruma Velvet Petals',
    comboPrice: 495,
    regularPriceFallback: 540,
    itemMatchers: [
      { label: 'Crema Velvet Petals', priceFallback: 270, keywords: ['crema', 'velvet petals'] },
      { label: 'Bruma Velvet Petals', priceFallback: 270, keywords: ['bruma', 'velvet petals'] },
    ],
  },
  {
    id: 'tema-exfoliacion',
    section: 'Temáticos y Cuidado Personal',
    title: 'Exfoliación y Suavidad',
    subtitle: 'Exfoliante Tree Hut + Crema Coastal Dreaming',
    comboPrice: 595,
    regularPriceFallback: 648,
    itemMatchers: [
      { label: 'Exfoliante Coco Colada', priceFallback: 279, keywords: ['exfoliante', 'coco colada'] },
      { label: 'Crema Coastal Dreaming', priceFallback: 369, keywords: ['crema', 'coastal dreaming'] },
    ],
  },
  {
    id: 'tema-noche-relax',
    section: 'Temáticos y Cuidado Personal',
    title: 'Noche de Relax',
    subtitle: 'Vela 3 Mechas + Crema Viaje Lavender Vanilla',
    comboPrice: 730,
    regularPriceFallback: 798,
    itemMatchers: [
      { label: 'Vela Snowflakes & Cashmere', priceFallback: 599, keywords: ['vela', 'snowflakes'] },
      { label: 'Crema Viaje Lavender Vanilla', priceFallback: 199, keywords: ['crema', 'lavender vanilla'] },
    ],
  },
];

export default function BazarCatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [discountRate, setDiscountRate] = useState(10);

  useEffect(() => {
    let mounted = true;
    getActiveProducts()
      .then((list) => {
        if (!mounted) return;
        const physical = (list || []).filter((p) => {
          const isCj = Boolean((p.sku && p.sku.startsWith('CJ')) || (p.brand && p.brand.toLowerCase().includes('cj dropshipping')));
          const isJp = Boolean((p.sku && p.sku.startsWith('JP-')) || (p.brand && p.brand.toLowerCase().includes('rakuten')));
          return !isCj && !isJp && Number(p.stock || 0) > 0;
        });
        setProducts(physical);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const resolvedCombos = useMemo(() => {
    return CURATED_COMBOS.map((spec) => {
      const resolvedItems = spec.itemMatchers.map((matcher) => {
        const found = products.find((p) => {
          const t = (p.title || '').toLowerCase();
          return matcher.keywords.every((kw) => t.includes(kw.toLowerCase()));
        });
        return {
          label: found?.title || matcher.label,
          image: found?.images?.[0] || '/no-image.svg',
          price: found ? Number(found.publicPrice || matcher.priceFallback) : matcher.priceFallback,
        };
      });
      const regularPrice = resolvedItems.reduce((sum, it) => sum + it.price, 0) || spec.regularPriceFallback;
      const comboPrice = Math.round((regularPrice * (1 - discountRate / 100)) / 10) * 10;
      const discountPercent = Math.max(5, Math.round((1 - comboPrice / regularPrice) * 100));
      return {
        ...spec,
        comboPrice,
        resolvedItems,
        regularPrice,
        discountPercent,
      };
    });
  }, [products, discountRate]);

  const sections: CuratedComboSpec['section'][] = [
    'Sets por Fragancia',
    'Hogar y Auto',
    'Temáticos y Cuidado Personal',
  ];

  const categories = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const p of products) {
      const cat = p.category || 'Otros';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(p);
    }
    return Array.from(map.entries());
  }, [products]);

  return (
    <div className="min-h-screen bg-[#F5F2EC] text-[#113B34] font-sans">
      <header className="print:hidden sticky top-0 z-20 bg-[#113B34] text-white px-4 sm:px-8 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/tienda" className="text-xs font-bold text-white/80 hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Tienda
          </Link>
          <span className="text-white/30">|</span>
          <h1 className="text-sm sm:text-base font-extrabold tracking-tight">Catálogo Bazar FoxDrop</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-white/10 rounded-xl px-3 py-1.5">
            <span className="text-[11px] font-bold text-white/90">Descuento: {discountRate}%</span>
            <input
              type="range"
              min={8}
              max={20}
              step={1}
              value={discountRate}
              onChange={(e) => setDiscountRate(Number(e.target.value))}
              className="w-24 accent-[#E65F2B] cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-[#E65F2B] hover:bg-[#d25220] text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition"
          >
            <Printer className="w-4 h-4" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-10">
        <section className="bg-[#113B34] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#E65F2B] text-white px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Edición Bazar • {resolvedCombos.length} Paquetes Armados
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">FoxDrop — Tu atajo al mundo</h2>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Sets por fragancia, combos para hogar y auto, y kits temáticos con precio especial de bazar
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-white/70">Tienda en línea</p>
            <p className="text-lg font-black text-[#E65F2B]">foxdrop.mx</p>
          </div>
        </section>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm font-semibold text-slate-500 border border-slate-200">
            Cargando fotos y precios reales del inventario...
          </div>
        ) : (
          <>
            {sections.map((sectionName) => {
              const sectionCombos = resolvedCombos.filter((c) => c.section === sectionName);
              return (
                <section key={sectionName} className="space-y-4 break-inside-avoid-page">
                  <div className="flex items-baseline justify-between border-b border-[#113B34]/15 pb-2">
                    <h3 className="text-xl font-black text-[#113B34]">{sectionName}</h3>
                    <span className="text-xs font-bold text-[#E65F2B]">{sectionCombos.length} paquetes</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {sectionCombos.map((combo) => (
                      <div
                        key={combo.id}
                        className="break-inside-avoid bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between shadow-2xs"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <div>
                              <h4 className="font-black text-sm text-[#113B34]">{combo.title}</h4>
                              <p className="text-[11px] text-slate-500">{combo.subtitle}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-[#E65F2B] text-white text-[11px] font-black shrink-0">
                              -{combo.discountPercent}% OFF
                            </span>
                          </div>

                          <div className={`grid gap-2 mb-3 ${combo.resolvedItems.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                            {combo.resolvedItems.map((item, idx) => (
                              <div key={idx} className="bg-[#F5F2EC] rounded-xl p-1.5 flex flex-col items-center text-center">
                                <img
                                  src={item.image}
                                  alt={item.label}
                                  className="w-16 h-16 object-contain rounded-lg bg-white"
                                />
                                <p className="text-[10px] font-semibold text-slate-700 line-clamp-2 mt-1 leading-tight">
                                  {item.label}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                          <span className="text-xs text-slate-400 line-through">
                            ${combo.regularPrice.toLocaleString('es-MX')} MXN
                          </span>
                          <span className="text-lg font-black text-[#113B34]">
                            ${combo.comboPrice.toLocaleString('es-MX')} MXN
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}

            <section className="space-y-8">
              <h3 className="text-xl font-black text-[#113B34]">Catálogo Individual Disponible ({products.length})</h3>
              {categories.map(([catName, catItems]) => (
                <div key={catName} className="space-y-3 break-inside-avoid-page">
                  <h4 className="text-sm font-black uppercase tracking-wider text-[#E65F2B] border-b border-[#113B34]/15 pb-1">
                    {catName} ({catItems.length})
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {catItems.map((p) => (
                      <div key={p.id} className="break-inside-avoid bg-white rounded-xl border border-slate-200 p-3 flex flex-col justify-between">
                        <div className="flex flex-col items-center text-center">
                          <img
                            src={p.images?.[0] || '/no-image.svg'}
                            alt={p.title}
                            className="w-24 h-24 object-contain mb-2"
                          />
                          <p className="text-xs font-bold text-[#113B34] line-clamp-2 leading-snug">{p.title}</p>
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-black text-[#E65F2B]">
                              ${(Math.round((Number(p.publicPrice || 0) * (1 - discountRate / 100)) / 10) * 10).toLocaleString('es-MX')}
                            </span>
                            <span className="text-[10px] text-slate-400 line-through">
                              ${Number(p.publicPrice || 0).toLocaleString('es-MX')}
                            </span>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400">{p.stock} disp.</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
