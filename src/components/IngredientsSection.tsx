import React, { useState } from "react";
import { Sparkles, CheckCircle2, FlaskConical, CircleChevronRight } from "lucide-react";
import { Ingredient } from "../types";

export default function IngredientsSection() {
  const [activeId, setActiveId] = useState<string>("ing-vitc");

  const ingredients: Ingredient[] = [
    {
      id: "ing-vitc",
      name: "Vitamin C (L-Ascorbic)",
      icon: "🍊",
      shortDesc: "The gold-standard shield for skin brightening, hyperpigmentation cure & photoprotection.",
      advantages: [
        "Clinically reduces dark spots and hyperpigmentation by up to 82% over 4 weeks.",
        "Potent antioxidant properties that neutralize environmental pollution free-radicals.",
        "Triggers deep dermal fibroblastic collagen synthesis, visibly tightening facial wrinkles.",
        "Evens out stubborn sun-damage and boosts overall skin luminance scores."
      ]
    },
    {
      id: "ing-hyaluronic",
      name: "Hyaluronic Acid",
      icon: "💧",
      shortDesc: "Multi-molecular structural plumper that binds up to 1000x its weight in absolute moisture.",
      advantages: [
        "Infiltrates multiple epidermal layers for instant, standard structural plumpness.",
        "Locks hydration deep inside cells for up to 72 hours continuously.",
        "Softens fine expression wrinkles and heals structural dry flakiness.",
        "Supports pristine skin elasticity & repairs sensitive barrier layers."
      ]
    },
    {
      id: "ing-niacinamide",
      name: "Niacinamide (Vitamin B3)",
      icon: "⚗️",
      shortDesc: "Scientific multitasker for radical pore minimization, barrier health & sebum control.",
      advantages: [
        "Visibly shrinks enlarged skin pores for a completely smooth, satin finish.",
        "Regulates hyperactive sebaceous gland oil production without any dryness.",
        "Accelerates ceramide creation to strengthen skin defense barrier structure.",
        "Calms underlying redness and fades stubborn post-acne pigmentation marks."
      ]
    },
    {
      id: "ing-retinol",
      name: "Retinol (Vitamin A)",
      icon: "🌙",
      shortDesc: "The ultimate clinical standard for cellular turnover, skin smoothing & anti-aging.",
      advantages: [
        "Speeds up epidermal skin cell cycles to reveal fresh, flawless skin layers.",
        "Visibly smooths deep-set wrinkles and prevents fine-line generation.",
        "Enhances localized bloodstream circulation for a youthful rosy cheek volume.",
        "Clears pores and balances bumpy cellular micro-topography."
      ]
    },
    {
      id: "ing-ceramides",
      name: "Ceramides Complex",
      icon: "🌸",
      shortDesc: "Essential intercellular lipids that constitute 50% of the natural skin barrier.",
      advantages: [
        "Locks in essential dermal moisture, protecting against dehydration.",
        "Prevents microscopic external allergens and bacteria from invading skin layers.",
        "Extremely effective in healing flakiness, sensitivity, eczema, and skin irritation.",
        "Perfect for maintaining a soft, youthful, and resilient face texture."
      ]
    },
    {
      id: "ing-salicylic",
      name: "Salicylic Acid (BHA)",
      icon: "🌿",
      shortDesc: "Oil-soluble beta hydroxy acid that exfoliates deep inside pores.",
      advantages: [
        "Deeply penetrates inside hair follicles to dissolve trapped oil and dirt.",
        "Prevents acne break-outs, blackheads, and skin blemishes.",
        "Gently removes dead surface cells for continuous smooth clarifying results.",
        "Calms active pore swelling and reduces redness."
      ]
    }
  ];

  const currentIng = ingredients.find(i => i.id === activeId) || ingredients[0];

  return (
    <section id="ingredients" className="py-24 bg-[#0a0a0c] text-stone-100 border-t border-stone-850 no-print">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-[11px] font-bold text-[#BF9B30] tracking-[4px] uppercase block">
            🧪 Scientific Superiority 🧪
          </span>
          <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-stone-100">
            Ingredients & <span className="italic text-[#BF9B30]">Clinical Advantages</span>
          </h2>
          <p className="text-stone-400 max-w-xl mx-auto text-xs md:text-sm">
            Our raw active ingredients are certified chemically pure. Click on any active inside the section to view its explicit dermatologist-approved clinical advantages.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Active Ingredients Selector List */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="text-[10px] font-extrabold text-stone-500 uppercase tracking-wider block mb-1 font-mono text-left">
              Select Active Bio-Agent:
            </span>
            {ingredients.map((ing) => {
              const isActive = ing.id === activeId;
              return (
                <button
                  key={ing.id}
                  onClick={() => setActiveId(ing.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left cursor-pointer ${
                    isActive
                      ? "bg-stone-900 border-[#BF9B30] shadow-md translate-x-1 text-stone-100"
                      : "bg-stone-950 border-stone-800 hover:bg-stone-900 text-stone-400 hover:text-stone-200"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="text-2xl filter saturate-100">{ing.icon}</span>
                    <div>
                      <h4 className="text-xs font-extrabold tracking-wider uppercase text-stone-200">{ing.name}</h4>
                      <p className="text-[10px] text-stone-500 line-clamp-1 mt-0.5 leading-relaxed">{ing.shortDesc}</p>
                    </div>
                  </div>
                  <CircleChevronRight 
                    size={16} 
                    className={`transition-transform duration-300 ${
                      isActive ? "text-[#BF9B30] translate-x-0.5" : "text-stone-600"
                    }`} 
                  />
                </button>
              );
            })}
          </div>

          {/* Advantages Showcase Screen */}
          <div className="lg:col-span-7 bg-stone-950 rounded-2xl border border-stone-800 p-6 md:p-10 shadow-lg text-left min-h-[440px] flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center gap-4 border-b border-stone-800 pb-5">
                <span className="text-4xl filter drop-shadow-md">{currentIng.icon}</span>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-stone-200 tracking-wider uppercase">
                    {currentIng.name}
                  </h3>
                  <span className="text-[9px] font-bold text-[#BF9B30] tracking-widest uppercase flex items-center gap-1.5 mt-0.5 font-mono">
                    <FlaskConical size={10} /> Certified Medical Grade Active Agent
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-stone-500 tracking-wider">Functional Role:</p>
                <p className="text-sm text-stone-300 leading-relaxed font-serif italic">
                  "{currentIng.shortDesc}"
                </p>
              </div>

              <div className="space-y-4 font-sans">
                <p className="text-xs font-semibold uppercase text-stone-500 tracking-wider">
                  Dermatologically Proven Advantages:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentIng.advantages.map((adv, idx) => (
                    <div 
                      key={idx} 
                      className="flex gap-2.5 p-3.5 bg-stone-900 border border-stone-800 rounded-lg items-start hover:border-[#BF9B30]/30 transition-colors"
                    >
                      <CheckCircle2 size={16} className="text-[#BF9B30] shrink-0 mt-0.5" />
                      <p className="text-xs text-stone-300 leading-relaxed">{adv}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-stone-850 pt-4 flex justify-between items-center text-[10px] text-stone-500 font-mono">
              <span>Standard AWiRA Clinical Trial Series</span>
              <span>June 6, 2026 Verification Status</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
