import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import MobileAutoCarousel from '@/frontend/components/MobileAutoCarousel';
import {
  ShieldCheck,
  EyeOff,
  Lock,
  Truck,
  FileText,
  UserCheck,
  ArrowRight,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Discreet Shipping & Privacy Policy | 100% Confidential Guarantee',
  description:
    'Raftaar Privacy Policy & Discreet Delivery Protocol. Learn how our 100% plain, unmarked brown boxes, anonymous billing statements, and 256-bit data encryption keep your intimate wellness completely private.',
  openGraph: {
    title: 'Discreet Shipping & Privacy Policy | Raftaar Luxury Wellness',
    description:
      'Learn how our 100% plain unmarked packaging and anonymous billing statements keep your adult wellness purchases completely private.',
    url: 'https://raftaar.in/privacy-policy',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Discreet Shipping & Privacy Policy | Raftaar',
    description: '100% Plain packaging guarantee and anonymous billing descriptors across India.',
  },
  alternates: {
    canonical: 'https://raftaar.in/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-10 w-full">
        
        {/* Header Hero */}
        <div className="text-center space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F5E43]/10 border border-[#1F5E43]/25 text-[#1F5E43] text-[11px] font-semibold uppercase tracking-wider">
            <EyeOff className="w-3.5 h-3.5" />
            100% Zero-Trace Confidentiality
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#111111] tracking-tight">
            Discreet Shipping &amp; Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-[#5C5954] max-w-2xl mx-auto leading-relaxed">
            Your intimacy is personal. At Raftaar (Raftaar Group), complete discretion is built into every step of our fulfillment, billing, and data handling.
          </p>
          <p className="text-xs text-[#8E8980] font-mono">
            Last Updated: October 2026 &bull; Compliant with Indian Digital Personal Data Protection Act
          </p>
        </div>

        {/* 4 Pillars Grid -> 1-Column Auto-Scroll with Arrows on Mobile */}
        <MobileAutoCarousel
          desktopGridClass="sm:grid sm:grid-cols-2"
          intervalMs={3800}
          headerLeft={
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5954]">
              Privacy Pillars
            </span>
          }
        >
          <div className="p-6 rounded-2xl bg-white border border-[#E6E2DA] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] text-[#111111] flex items-center justify-center">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">100% Plain Packaging</h3>
            <p className="text-xs text-[#5C5954] leading-relaxed">
              Every parcel leaves our facility in a plain, unmarked brown cardboard box or heavy opaque polybag with tamper-proof black security tape. Zero outer logos, zero product descriptions, zero brand names.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E6E2DA] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] text-[#C81E25] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">Anonymous Billing Descriptor</h3>
            <p className="text-xs text-[#5C5954] leading-relaxed">
              Your bank account, credit card, or UPI statement will display only a generic billing descriptor such as &ldquo;PT Logistics Services&rdquo;. No mention of adult products or wellness.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E6E2DA] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] text-[#1F5E43] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">Zero Third-Party Data Sharing</h3>
            <p className="text-xs text-[#5C5954] leading-relaxed">
              We never sell, rent, or monetize your contact information, phone numbers, or order histories with data brokers, ad networks, or telemarketers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E6E2DA] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] text-[#111111] flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">Discreet Delivery Couriers</h3>
            <p className="text-xs text-[#5C5954] leading-relaxed">
              We partner exclusively with top-tier logistics providers (BlueDart, Delhivery, Xpressbees). Delivery couriers have zero knowledge of parcel contents and require an OTP upon handover.
            </p>
          </div>
        </MobileAutoCarousel>

        {/* Detailed Policy Sections */}
        <div className="bg-white rounded-2xl p-6 sm:p-10 border border-[#E6E2DA] space-y-8 text-xs sm:text-sm text-[#5C5954] leading-relaxed">
          
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <FileText className="w-5 h-5 text-rose-600" />
              1. What Information We Collect
            </h2>
            <p>
              To process and fulfill your orders, we collect strictly necessary transactional information:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li><strong>Contact Information:</strong> Full name, shipping address, pin code, phone number, and optional email.</li>
              <li><strong>Order History:</strong> Products purchased, pack sizes, and timestamp for fulfillment purposes.</li>
              <li><strong>Payment Records:</strong> Transaction reference IDs and payment method (UPI, Card, COD). We <em>never</em> store your credit card CVV or net-banking credentials on our servers.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-slate-200/80 pt-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-rose-600" />
              2. Strict 18+ Age Verification
            </h2>
            <p>
              Raftaar products and services are exclusively intended for adult individuals aged 18 and older. We do not knowingly collect personal information from minors. By using our website and placing an order, you verify that you are at least 18 years of age.
            </p>
          </section>

          <section className="space-y-3 border-t border-slate-200/80 pt-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <Lock className="w-5 h-5 text-rose-600" />
              3. Data Encryption &amp; Security Standards
            </h2>
            <p>
              All traffic between your browser and our servers is secured using 256-bit TLS encryption (HTTPS). Furthermore:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>Our production servers operate behind strict Content Security Policies and Next.js Edge proxy guards.</li>
              <li>Administrative access requires cryptographic HMAC-SHA256 session tokens with brute-force rate-limiting.</li>
              <li>Order confirmation URLs utilize cryptographic tokens to prevent unauthorized scraping or enumeration.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-slate-200/80 pt-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <Truck className="w-5 h-5 text-rose-600" />
              4. Return &amp; Hygiene Policy
            </h2>
            <p>
              Due to strict hygiene, medical, and wellness safety regulations, intimate formulas (sprays, oils, personal consumables) cannot be accepted for return once opened. However, if your order arrives damaged, defective, or incorrect, our customer care concierge will dispatch a replacement immediately.
            </p>
          </section>

          <section className="space-y-3 border-t border-slate-200/80 pt-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-rose-600" />
              5. Contact Our Privacy Officer
            </h2>
            <p>
              If you have any questions regarding your confidential records, or wish to request data deletion, contact our Data Privacy Officer:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 space-y-1">
              <p>Email: <strong>privacy@playtime.in</strong></p>
              <p>Postal Address: Playtime Wellness Labs, Bandra West, Mumbai, Maharashtra 400050, India</p>
              <p>Confidential WhatsApp Helpline: +91 98765 43210</p>
            </div>
          </section>

        </div>

        {/* Bottom CTA */}
        <div className="text-center pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full btn-navy-red text-white text-xs font-black uppercase tracking-wider shadow-lg hover:shadow-xl transition-all"
          >
            <span>Return to Storefront</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </main>

      <AeroFooter />
    </div>
  );
}
