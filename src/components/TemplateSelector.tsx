"use client";

import { useState } from "react";
import { TEMPLATES } from "@/lib/templates";
import { Check } from "lucide-react";
import streetwearImg from "@/assets/streetwear.png";
import kids from "@/assets/kids.png";
import fashion from "@/assets/fashion.png";
import darkFashion from "@/assets/dark-fashion.png";
import promoGrid from "@/assets/promo-grid.png";
import ofertaUnica from "@/assets/oferta-unica.png";
import kidsPromo from "@/assets/kids-promo.png";
import diaDasCriancas from "@/assets/dia-das-criancas.png";
import diaDosPais from "@/assets/dia-dos-pais.png";
import foodPromo from "@/assets/food-promo.png";
import quickOffer from "@/assets/quick-offer.png";
import foodSpotlight from "@/assets/food-spotlight.png";
import retailImpact from "@/assets/retail-impact.png";
import bakeryRedImpact from "@/assets/bakery-red-impact.png";
import retailBakeryOffers from "@/assets/retail-bakery-offers.png";
import bakerySplitDiagonal from "@/assets/bakery-split-diagonal.png";
import boutiqueLuxo from "@/assets/boutique-luxo.png";
import PromoDaSemana from "@/assets/promo-da-semana.png";
import mosaicoPromocional from "@/assets/mosaico-promocional.png";
import comboLook from "@/assets/combo-look.png";
import modaEditorial from "@/assets/moda-editorial.png";
import modaBotanica from "@/assets/moda-botanica.png";
import hortifruti from "@/assets/hortifruti.jpg";
import mosaicoOfertas from "@/assets/mosaico-ofertas.jpg";
import ofertaCarnivora from "@/assets/oferta-carnivora.jpg";
import cakeShowcase from "@/assets/cake-showcase.jpg";
import editorialFashionPromo from "@/assets/editorial-fashion-promo.png";
import casualFashionPromo from "@/assets/casual-fashion-promo.png"
import cleanCasualFathersDay from "@/assets/clean-casual-fathers-day.png"
import groceryColorBlockSpotlight from "@/assets/grocery-color-block-spotlight.png"

interface TemplateSelectorProps {
  value: string;
  onChange: (id: string) => void;
}

export function TemplateSelector({ value, onChange }: TemplateSelectorProps) {
  // Extract unique categories (e.g. "Geral", "Moda", "Infantil")
  const categories = [
    "Todos",
    ...Array.from(new Set(TEMPLATES.map((t) => t.category || "Geral").filter(Boolean)))
  ];

  // Set initial category tab based on the selected template, or default to "Todos"
  const [activeCategory, setActiveCategory] = useState<string>(() => {
    const selectedTemplate = TEMPLATES.find((t) => t.id === value);
    return selectedTemplate?.category || "Todos";
  });

  // Filter templates by active category
  const filteredTemplates = activeCategory === "Todos"
    ? TEMPLATES
    : TEMPLATES.filter((t) => (t.category || "Geral") === activeCategory);

  // Group templates by category and subcategory
  const grouped: Record<string, Record<string, typeof TEMPLATES>> = {};

  filteredTemplates.forEach((template) => {
    const cat = template.category || "Geral";
    const subcat = template.subcategory || "Geral";

    if (!grouped[cat]) {
      grouped[cat] = {};
    }
    if (!grouped[cat][subcat]) {
      grouped[cat][subcat] = [];
    }
    grouped[cat][subcat].push(template);
  });

  return (
    <div className="space-y-4">
      {/* Category Pills Container */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-stone-100 dark:bg-stone-900/60 rounded-xl border border-muted/40 w-fit">
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${activeCategory === cat
              ? "bg-background text-foreground shadow-sm ring-1 ring-black/5 dark:ring-white/5"
              : "text-muted-foreground hover:text-foreground hover:bg-stone-200/50 dark:hover:bg-stone-800/50"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Render grouped templates */}
      <div className="space-y-6">
        {Object.entries(grouped).map(([categoryName, subcategories]) => {
          const showCategoryHeader = activeCategory === "Todos";

          return (
            <div key={categoryName} className="space-y-4">
              {showCategoryHeader && (
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                    {categoryName}
                  </span>
                  <div className="h-px flex-1 bg-muted/40" />
                </div>
              )}

              <div className="space-y-4">
                {Object.entries(subcategories).map(([subcategoryName, templates]) => (
                  <div key={subcategoryName} className="space-y-2">
                    <h4 className="text-[10px] font-bold text-muted-foreground/80 tracking-widest flex items-center gap-1.5 uppercase">
                      <span className="inline-block size-1.5 rounded-full bg-indigo-500/50" />
                      {subcategoryName}
                    </h4>

                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-1 px-1 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 scrollbar-none">
                      {templates.map((template) => {
                        const isSelected = template.id === value;
                        return (
                          <div
                            key={template.id}
                            onClick={() => onChange(template.id)}
                            className={`relative flex flex-col justify-between cursor-pointer rounded-xl border-2 p-3 transition-all hover:shadow-sm w-[72vw] max-w-[230px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:shrink ${isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-muted hover:border-muted-foreground/30 bg-card"
                              }`}
                          >
                            {isSelected && (
                              <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-0.5 z-10">
                                <Check className="size-3" />
                              </div>
                            )}

                            <div className="space-y-2">
                              {/* Visual Thumbnail Simulator */}
                              <div className={`w-full h-46 rounded-lg flex flex-col items-center justify-center p-2 text-center relative overflow-hidden shadow-inner ${template.previewColor}`}>
                                {/* Subtle decorative patterns based on template */}
                                {template.id === "minimalist" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2.5 opacity-60">
                                    <div className="text-[5px] tracking-[0.2em] uppercase font-light">MINIMAL</div>
                                    <div className="w-6 h-6 rounded bg-stone-200 border border-stone-300 shadow-sm" />
                                    <div className="text-[5px] font-bold">R$ 99,90</div>
                                  </div>
                                )}
                                {template.id === "elegant" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2.5 bg-gradient-to-b from-slate-900 to-black opacity-90 text-amber-100">
                                    <div className="absolute inset-0 border border-amber-500/20 m-0.5 rounded-sm" />
                                    <div className="text-[5px] font-serif tracking-widest uppercase italic text-amber-400">Premium</div>
                                    <div className="w-5 h-5 rounded-full bg-slate-800 border border-amber-500/30 shadow-md" />
                                    <div className="text-[5px] font-serif text-amber-200">Sofisticação</div>
                                  </div>
                                )}
                                {template.id === "promo" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-center p-2 bg-rose-600 text-white font-black overflow-hidden">
                                    <div className="absolute -top-3 -left-3 size-8 rounded-full bg-amber-400 opacity-20 rotate-12" />
                                    <div className="text-[7px] uppercase tracking-wider text-amber-300">OFERTA</div>
                                    <div className="w-6 h-6 rounded bg-white shadow-lg border-2 border-amber-400 flex items-center justify-center" />
                                    <div className="bg-amber-400 text-black px-1 py-0.5 rounded text-[7px] font-extrabold mt-1 scale-90">
                                      50% OFF
                                    </div>
                                  </div>
                                )}
                                {template.id === "streetwear" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-slate-800 to-slate-900 text-white font-bold overflow-hidden">
                                    <img
                                      src={streetwearImg.src}
                                      alt="Streetwear"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                                {template.id === "kids" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-sky-400 to-sky-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={kids.src}
                                      alt="Kids"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                                {template.id === "fashion" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={fashion.src}
                                      alt="Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                                {template.id === "dark-fashion" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={darkFashion.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "promo-grid-lace-header" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={mosaicoPromocional.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "grocery-tabloid-grid" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={mosaicoOfertas.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "flash-offer-carnivora" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={ofertaCarnivora.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "fashion-combo-pinwheel" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={comboLook.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}


                                {template.id === "fashion-editorial-slant" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={modaEditorial.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "fashion-botanical-discount" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={modaBotanica.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "luxury-single-oval-light" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={boutiqueLuxo.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                grocery-color-block-spotlight
                                {template.id === "grocery-color-block-spotlight" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={hortifruti.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}


                                {template.id === "fashion-duo-spotlight-light" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={PromoDaSemana.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "promo-grid" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 text-white font-bold overflow-hidden">
                                    <img
                                      src={promoGrid.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "oferta-unica" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={ofertaUnica.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "kids-promo" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={kidsPromo.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "dia-das-criancas" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={diaDasCriancas.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "dia-dos-pais" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={diaDosPais.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "food-promo" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={foodPromo.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "quick-offer" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={quickOffer.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "bakery-spotlight" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={foodSpotlight.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "retail-impact" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={retailImpact.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "retail-bakery-offers" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={retailBakeryOffers.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "bakery-red-impact" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={bakeryRedImpact.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "bakery-split-diagonal" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={bakerySplitDiagonal.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "gourmet-cakes-showcase" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={cakeShowcase.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "editorial-fashion-promo" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={editorialFashionPromo.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "casual-urban-fashion-promo" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={casualFashionPromo.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "clean-casual-fathers-day" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={cleanCasualFathersDay.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                {template.id === "retail-cosmetics-delicate-promo" && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-between p-2 bg-white text-white font-bold overflow-hidden">
                                    <img
                                      src={groceryColorBlockSpotlight.src}
                                      alt="Dark Fashion"
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                              </div>


                              <div className="space-y-1">
                                <h5 className="text-xs font-semibold leading-none">{template.title}</h5>
                                <p className="text-[10px] text-muted-foreground line-clamp-2">
                                  {template.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
