import React from "react";
import { Phone, Mail, MessageSquare, MapPin, Clock } from "lucide-react";

export default function ContactUs() {
  const number = "03704613242";
  const email = "awaisaslam2583@gmail.com";
  // Pakistan international format WhatsApp URL
  const waUrl = "https://wa.me/923704613242?text=Hello%20AWiRA%20Cosmetics!%20I%20would%20like%20to%20place%20an%20order.";

  return (
    <section id="contact" className="py-24 bg-[#121214] border-t border-stone-850 no-print">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          
          {/* Detailed Contact Details Left Panel */}
          <div className="lg:col-span-5 space-y-8 text-left flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-[11px] font-bold text-[#BF9B30] tracking-[4px] uppercase block">
                ✦ Always At Assistance ✦
              </span>
              <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-stone-100">
                Reach Out to <span className="italic text-[#BF9B30]">AWiRA Cosmetics</span>
              </h2>
              <p className="text-stone-400 text-xs md:text-sm leading-relaxed font-sans">
                Our luxury advisory desk is online 24/7 to design your personal skin solutions, track shipping dispatches, or manage custom orders.
              </p>
            </div>

            <div className="space-y-4 font-sans">
              {/* Telephone */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-stone-950 border border-stone-850 hover:border-[#BF9B30]/30 transition-all">
                <div className="p-3 bg-stone-900 text-[#BF9B30] rounded-lg">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-stone-500 tracking-wider">Direct Hotline Phone</p>
                  <a href={`tel:${number}`} className="text-sm font-bold text-stone-100 hover:underline font-mono">
                    {number}
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-stone-950 border border-stone-850 hover:border-[#BF9B30]/30 transition-all">
                <div className="p-3 bg-stone-900 text-[#BF9B30] rounded-lg">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-stone-500 tracking-wider">Expert Advisory Email</p>
                  <a href={`mailto:${email}`} className="text-sm font-bold text-stone-100 hover:underline font-mono">
                    {email}
                  </a>
                </div>
              </div>

              {/* Clinical physical place */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-stone-950 border border-stone-850 hover:border-[#BF9B30]/30 transition-all">
                <div className="p-3 bg-stone-900 text-[#BF9B30] rounded-lg">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-stone-500 tracking-wider">Clinical Brand Location</p>
                  <p className="text-xs font-semibold text-stone-200">
                    AWiRA Labs, DHA Phase 6, Lahore, Pakistan
                  </p>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-stone-400 flex items-center gap-1.5 bg-stone-950 p-3 rounded-lg border border-stone-850 font-sans">
              <Clock size={12} className="text-[#BF9B30]" />
              <span>Response Turnaround Time: Within 10 minutes on WhatsApp dispatches</span>
            </div>
          </div>

          {/* WhatsApp Direct Hook & Premium Contact Forms */}
          <div className="lg:col-span-7 bg-stone-950 p-6 md:p-10 rounded-2xl border border-stone-850 shadow-lg flex flex-col justify-between text-left">
            <div className="space-y-6">
              <span className="text-[9px] font-extrabold text-[#BF9B30] tracking-[2.5px] uppercase bg-stone-900 px-3 py-1.5 rounded-full border border-stone-800 inline-block font-mono">
                ⚡ Instant WhatsApp Chat Routing
              </span>
              
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-150">
                Would you like to speak directly on Whatsapp?
              </h3>
              
              <p className="text-stone-300 text-xs sm:text-sm leading-relaxed font-sans">
                By clicking the active button below, we will instantly redirect you to our Whatsapp support terminal. You can consult with our founder, Awais Aslam, request immediate skincare trial recommendations, or submit address listings for wholesale arrangements.
              </p>

              <div className="bg-stone-909 p-4 rounded-xl border border-stone-850 flex items-start gap-3">
                <span className="text-xl">✅</span>
                <p className="text-xs text-stone-400 leading-relaxed font-sans">
                  <strong>Safe Encrypted Support:</strong> Our direct mobile line is <strong className="text-stone-100 font-mono">03704613242</strong>. Clicking the button initiates an automated direct greeting text.
                </p>
              </div>
            </div>

            <div className="pt-8 border-t border-stone-850 mt-6 select-none">
              <a 
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[rgba(37,211,102,1)] hover:bg-[rgba(30,190,90,1)] text-white font-extrabold px-8 py-4 uppercase text-xs tracking-widest rounded-xl transition-transform transform active:scale-95 shadow-md shadow-emerald-900"
              >
                <MessageSquare size={18} /> Connect on WhatsApp (03704613242)
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
