'use client';

import { useEffect, useMemo, useState } from 'react';
import { getActiveProducts } from '@/lib/products';
import type { Product } from '@/types';
import { Printer, Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ComboCard {
  id: string;
  title: string;
  subtitle: string;
  discountPercent: number;
  items: Product[];
  regularPrice: number;
  comboPrice: number;
}

export default function BazarCatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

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

  const combos = useMemo<ComboCard[]>(() => {
    const creams = products.filter((p) => /crema|lotion|body cream/i.test(p.title));
    const mists = products.filter((p) => /bruma|mist|fragancia/i.test(p.title));
    const scrubs = products.filter((p) => /exfoliante|scrub|tree hut/i.test(p.title));

    const result: ComboCard[] = [];

    // 1. Dúos Clásicos (Crema + Bruma, 10% OFF)
    const duoCount = Math.min(creams.length, mists.length, 12);
    for (let i = 0; i < duoCount; i++) {
      const c = creams[i];
      const m = mists[i];
      const regular = Number(c.publicPrice || 0) + Number(m.publicPrice || 0);
      result.push({
        id: `duo-clasico-${i}`,
        title: 'Dúo Clásico Body Care',
        subtitle: 'Crema Corporal + Bruma / Mist',
        discountPercent: 10,
        items: [c, m],
        regularPrice: regular,
        comboPrice: Math.round(regular * 0.9),
      });
    }

    // 2. Dúos Spa (Exfoliante + Crema, 10% OFF)
    const spaCount = Math.min(scrubs.length, creams.length, 10);
    for (let i = 0; i < spaCount; i++) {
      const s = scrubs[i];
      const c = creams[(i + duoCount) % creams.length];
      const regular = Number(s.publicPrice || 0) + Number(c.publicPrice || 0);
      result.push({
        id: `duo-spa-${i}`,
        title: 'Dúo Spa & Renovación',
        subtitle: 'Exfoliante Corporal + Crema',
        discountPercent: 10,
        items: [s, c],
        regularPrice: regular,
        comboPrice: Math.round(regular * 0.9),
      });
    }

    // 3. Kits Completos (Exfoliante + Crema + Bruma, 15% OFF)
    const kitCount = Math.min(scrubs.length, creams.length, mists.length, 8);
    for (let i = 0; i < kitCount; i++) {
      const s = scrubs[i];
      const c = creams[i];
      const m = mists[i];
      const regular = Number(s.publicPrice || 0) + Number(c.publicPrice || 0) + Number(m.publicPrice || 0);
      result.push({
        id: `kit-completo-${i}`,
        title: 'Kit Ritual Completo',
        subtitle: 'Exfoliante + Crema + Bruma',
        discountPercent: 15,
        items: [s, c, m],
        regularPrice: regular,
        comboPrice: Math.round(regular * 0.85),
      });
    }

    return result;
  }, [products]);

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
      {/* Barra superior (oculta al imprimir) */}
      <header className="print:hidden sticky top-0 z-20 bg-[#113B34] text-white px-4 sm:px-8 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/tienda" className="text-xs font-bold text-white/80 hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Tienda
          </Link>
          <span className="text-white/30">|</span>
          <h1 className="text-sm sm:text-base font-extrabold tracking-tight">Catálogo Bazar FoxDrop</h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 rounded-xl bg-[#E65F2B] hover:bg-[#d25220] text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition"
        >
          <Printer className="w-4 h-4" />
          Imprimir / Guardar PDF
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-10">
        {/* Portada / Encabezado imprimible */}
        <section className="bg-[#113B34] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#E65F2B] text-white px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Edición Bazar • Stock Real
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">FoxDrop — Tu atajo al mundo</h2>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Combos armados con productos originales importados • Descuentos especiales de mostrador (10% y 15% OFF)
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-white/70">Tienda en línea</p>
            <p className="text-lg font-black text-[#E65F2B]">foxdrop.mx</p>
          </div>
        </section>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm font-semibold text-slate-500 border border-slate-200">
            Cargando inventario real para armar los combos...
          </div>
        ) : (
          <>
            {/* Sección de Combos */}
            {combos.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-black text-[#113B34]">Combos Especiales de Bazar</h3>
                  <span className="text-xs font-bold text-[#E65F2B]">{combos.length} combos disponibles</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {combos.map((combo) => (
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

                        <div className="grid grid-cols-3 gap-2 mb-3">
                          {combo.items.map((item) => (
                            <div key={item.id} className="bg-[#F5F2EC] rounded-xl p-1.5 flex flex-col items-center text-center">
                              <img
                                src={item.images?.[0] || '/no-image.svg'}
                                alt={item.title}
                                className="w-16 h-16 object-contain rounded-lg bg-white"
                              />
                              <p className="text-[10px] font-semibold text-slate-700 line-clamp-2 mt-1 leading-tight">
                                {item.title}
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
            )}

            {/* Catálogo por Categoría (Multipágina) */}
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
                          <span className="font-black text-[#E65F2B]">${Number(p.publicPrice || 0).toLocaleString('es-MX')}</span>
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
