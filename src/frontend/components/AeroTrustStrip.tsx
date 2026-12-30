'use client';

import React from 'react';
import { Truck, EyeOff, Award, Headphones } from 'lucide-react';
import MobileAutoCarousel from '@/frontend/components/MobileAutoCarousel';

export default function AeroTrustStrip() {
  const trustItems = [
    {
      icon: Truck,
      title: 'Free Discreet Shipping',
      description: 'Delivered in 2–4 business days',
    },
    {
      icon: EyeOff,
      title: '100% Plain Brown Box',
      description: 'Zero external brand markings',
    },
    {
      icon: Award,
      title: 'AYUSH Certified Herbs',
      description: 'Tested by independent NABL labs',
    },
    {
      icon: Headphones,
      title: '24/7 Medical Concierge',
      description: 'Confidential WhatsApp support',
    },
  ];

  return (
    <section id="trust-strip" className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 pt-4 w-full">
      <div className="rounded-2xl bg-white border border-[#E6E2DA] p-5 sm:p-6">
        <MobileAutoCarousel
          desktopGridClass="sm:grid sm:grid-cols-2 lg:grid-cols-4"
          intervalMs={3500}
          headerLeft={
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5954]">
              Raftaar Guarantee
            </span>
          }
        >
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#111111]" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#111111] leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#5C5954] mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </MobileAutoCarousel>
      </div>
    </section>
  );
}
