import React from "react";
import { Award, ShieldCheck, Calendar, Star, Sparkles, Check } from "lucide-react";

export default function AboutUs() {
  return (
    <section id="about" className="py-24 bg-[#121214] border-y border-stone-800 text-stone-200 no-print">
      <div className="max-w-5xl mx-auto px-6 lg:px-12 text-center space-y-10">
        
        {/* Decorative Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BF9B30]/10 border border-[#BF9B30]/30 mx-auto text-center">
          <Sparkles size={12} className="text-[#BF9B30]" />
          <span className="text-[10px] font-bold text-[#BF9B30] tracking-[3px] uppercase">
            ✦ Clinical Legacy & Philosophy ✦
          </span>
        </div>

        {/* Narrative Title */}
        <div className="space-y-4 max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-[#FAF9F6] leading-tight">
            The Scientific Standard Of <br/>
            <span className="italic text-[#BF9B30]">AWiRA Cosmetics</span>
          </h2>
          <p className="text-xs md:text-sm text-stone-400 uppercase tracking-widest font-mono">
            ESTABLISHED INTERNATIONAL COSMETIC FORMULARS
          </p>
        </div>

        {/* Brand Narrative Cards Bundle */}
        <div className="text-left max-w-4xl mx-auto space-y-6 md:space-y-8 leading-relaxed font-sans text-stone-300">
          <p className="text-sm md:text-base text-center leading-relaxed">
            Founded with a vision of premium skincare absolute transparency, <strong className="text-stone-100 uppercase">AWiRA</strong> is an international high-end dermaceutical brand. We design and deliver molecular active serums and restorative creams optimized for diverse skin matrices. By prioritizing peer-reviewed medical-grade concentrations, we help customers unlock cellular luminance and skin-barrier confidence.
          </p>

          {/* Golden highlight card emphasizing Launch Date June 6, 2026 */}
          <div className="bg-stone-950 border border-[#BF9B30]/30 p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-5 max-w-3xl mx-auto">
            <div className="w-14 h-14 bg-[#BF9B30]/15 text-[#BF9B30] rounded-full flex items-center justify-center shrink-0">
              <Calendar size={24} />
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-xs font-bold text-stone-100 uppercase tracking-wider">Official Milestone Announcement</h4>
              <p className="text-xs text-stone-400 leading-relaxed font-sans">
                True to our commitment to precision, the AWiRA global digital platform and verified online ordering interface was officially launched and secured on <strong className="text-[#BF9B30] font-mono">June 6, 2026</strong>. This milestone marks the dawn of pure scientific cosmetics access globally.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-800">
            <div className="bg-stone-900/50 p-5 rounded-xl border border-stone-800/60 flex items-start gap-4">
              <div className="p-2.5 bg-stone-950 text-[#BF9B30] rounded-lg shrink-0">
                <Award size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-100">Dermatological Precision</h4>
                <p className="text-[11px] text-stone-400 leading-relaxed">
                  Our products contain scientifically measured actives such as pure L-Ascorbic Acid, Niacinamide, and Peptides, tested and approved for exceptional barrier compatibility.
                </p>
              </div>
            </div>

            <div className="bg-stone-900/50 p-5 rounded-xl border border-stone-800/60 flex items-start gap-4">
              <div className="p-2.5 bg-stone-950 text-[#BF9B30] rounded-lg shrink-0">
                <ShieldCheck size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-100">Cruelty-Free & Natural Base</h4>
                <p className="text-[11px] text-stone-400 leading-relaxed">
                  We formulate from cold-pressed botanic lipids without toxic bleach, parabens, synthetic colors, or heavy metals. True craft is clean science.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
