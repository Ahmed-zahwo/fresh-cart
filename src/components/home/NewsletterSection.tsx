
"use client";

import {
  Mail,
  Leaf,
  Truck,
  Tag,
  ArrowRight,
  Apple,
  Play,
  Smartphone,
  Sparkles,
} from "lucide-react";

import { useState } from "react";
import type { SyntheticEvent  } from "react";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: SyntheticEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!email.trim()) return;

  console.log("Subscribed:", email);

  setEmail("");
};

  const features = [
    {
      icon: Leaf,
      title: "Fresh Picks Weekly",
    },
    {
      icon: Truck,
      title: "Free Delivery Codes",
    },
    {
      icon: Tag,
      title: "Members-Only Deals",
    },
  ];

  return (
    <section className="w-full bg-linear-to-br from-[#f0fdf8] via-white to-[#ecfdf8] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-[1580px] overflow-hidden rounded-[30px] border border-emerald-100/80 bg-white/40 p-6 shadow-[0_20px_60px_rgba(16,185,129,0.08)] sm:p-8 lg:p-12">

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-9">

        
          <div className="flex flex-col justify-center lg:border-r lg:border-emerald-100 lg:pr-10 xl:pr-12">

            
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[19px] bg-[#00b894] text-white shadow-lg shadow-emerald-200/70">
                <Mail size={25} strokeWidth={2} />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-[#009b78]">
                  Newsletter
                </p>

                <p className="text-sm text-slate-500">
                  50,000+ subscribers
                </p>
              </div>
            </div>

            
            <h2 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-[#101b2d] sm:text-4xl xl:text-[42px]">
              Get the Freshest Updates{" "}
              <span className="text-[#009f72]">
                Delivered Free
              </span>
            </h2>

            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Weekly recipes, seasonal offers & exclusive member perks.
            </p>

            
            <div className="mt-7 flex flex-wrap gap-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="flex items-center gap-2.5 rounded-full border border-emerald-100 bg-white px-4 py-3 shadow-sm transition-[transform,box-shadow] motion-ui hover:-translate-y-1 hover:shadow-md"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#009f72]">
                      <Icon size={16} fill="currentColor" />
                    </span>

                    <span className="whitespace-nowrap text-sm font-medium text-slate-600">
                      {feature.title}
                    </span>
                  </div>
                );
              })}
            </div>

            
            <form
              onSubmit={handleSubscribe}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-18 min-w-0 sm:flex-1 rounded-[17px] border border-slate-200 bg-white px-6 text-base text-slate-700 shadow-sm outline-none transition-[border-color,box-shadow] motion-fast placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 sm:h-16.5"
              />

              <button
                type="submit"
                className="flex h-16.5 shrink-0 items-center justify-center gap-3 rounded-[17px] bg-[#00a878] px-8 font-bold text-white shadow-lg shadow-emerald-200/70 transition-[transform,background-color,box-shadow] motion-ui hover:-translate-y-1 hover:bg-[#008f66] active:scale-95"
              >
                Subscribe
                <ArrowRight size={20} />
              </button>
            </form>

            
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-400 sm:text-sm">
              <Sparkles size={14} className="text-amber-500" />
              Unsubscribe anytime. No spam, ever.
            </p>
          </div>

          
          <div className="relative overflow-hidden rounded-[27px] bg-linear-to-br from-[#111a2b] via-[#172638] to-[#1e293b] p-7 text-white sm:p-9 lg:p-8 xl:p-9">

            
            <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative z-10">

              
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold uppercase text-emerald-400">
                <Smartphone size={14} />
                Mobile App
              </div>

              
              <h3 className="text-2xl font-extrabold leading-snug sm:text-[26px]">
                Shop Faster on Our App
              </h3>

              <p className="mt-5 text-sm leading-relaxed text-slate-400 sm:text-base">
                Get app-exclusive deals & 15% off your first order.
              </p>

              
              <div className="mt-8 flex flex-col gap-3">

                
                <a
                  href="https://www.apple.com/app-store/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-16.5 items-center gap-4 rounded-[14px] border border-white/10 bg-white/10 px-5 transition-colors motion-ui hover:border-emerald-400/50 hover:bg-white/15"
                >
                  <Apple size={23} fill="white" />

                  <div>
                    <p className="text-[11px] text-slate-400">
                      DOWNLOAD ON
                    </p>

                    <p className="text-base font-bold">
                      App Store
                    </p>
                  </div>
                </a>

                
                <a
                  href="https://play.google.com/store"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-16.5 items-center gap-4 rounded-[14px] border border-white/10 bg-white/10 px-5 transition-colors motion-ui hover:border-emerald-400/50 hover:bg-white/15"
                >
                  <Play size={23} fill="white" />

                  <div>
                    <p className="text-[11px] text-slate-400">
                      GET IT ON
                    </p>

                    <p className="text-base font-bold">
                      Google Play
                    </p>
                  </div>
                </a>
              </div>

              
              <div className="mt-8 flex flex-wrap items-center gap-2 text-sm">
                <div className="flex items-center gap-0.5 text-[#ffb800]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>

                <span className="text-slate-300">
                  4.9 · 100K+ downloads
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
