'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import AeroTechnologyGrid from '@/frontend/components/AeroTechnologyGrid';
import WhatsAppChatButton from '@/frontend/components/WhatsAppChatButton';
import { useCart } from '@/frontend/context/CartContext';
import {
  ChevronRight,
  CheckCircle2,
  FileCheck,
  ArrowRight,
  Zap,
  ShieldCheck,
  Sparkles,
  EyeOff,
  Stethoscope,
  FlaskConical,
  Leaf,
  Microscope,
  ChevronDown,
} from 'lucide-react';

export default function SciencePage() {
  const { setIsCartOpen } = useCart();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const detailedPillars = [
    {
      code: '01',
      badge: 'Transdermal Delivery',
      title: '10-Minute Micro-Absorption',
      icon: Zap,
      summary:
        'Botanical actives are micronized into a water-miscible Ayurvedic emulsion that penetrates the upper epidermis within 8–10 minutes.',
      details: [
        'Zero greasy or oily film left on the skin surface after absorption.',
        'Eliminates partner transfer once absorbed, unlike petroleum or silicone sprays.',
        '100% compatible with natural rubber latex and polyisoprene condoms.',
      ],
      metricLabel: 'Absorption Window',
      metricValue: '8–10 Mins',
    },
    {
      code: '02',
      badge: 'Regulatory Compliance',
      title: 'AYUSH Certified & GMP Manufactured',
      icon: ShieldCheck,
      summary:
        'Every Raftaar formulation is licensed under the Ministry of AYUSH (Ayurveda) and manufactured in ISO 9001 & GMP-certified facilities in India.',
      details: [
        'Full batch-level Certificate of Analysis (CoA) maintained for every production lot.',
        'Zero synthetic local anaesthetics (0% Lidocaine, 0% Benzocaine, 0% Prilocaine).',
        'Zero undeclared PDE-5 inhibitors or harsh chemical preservatives.',
      ],
      metricLabel: 'Facility Standard',
      metricValue: 'AYUSH + GMP',
    },
    {
      code: '03',
      badge: 'Selective Neuromodulation',
      title: 'Zero Numbness Mechanism',
      icon: Sparkles,
      summary:
        'Conventional delay sprays block voltage-gated sodium channels, deadening all feeling. Raftaar uses calibrated Eugenol and Menthol to gently lower hypersensitivity while preserving tactile warmth.',
      details: [
        'Calms hyper-reactive superficial nerve endings without anaesthesia.',
        'Maintains natural blood flow, arousal response, and erection firmness.',
        'Supports natural climax control rather than artificial desensitization.',
      ],
      metricLabel: 'Sensation Retained',
      metricValue: '100% Natural',
    },
    {
      code: '04',
      badge: 'Privacy Architecture',
      title: '100% Plain Box & Discreet Billing',
      icon: EyeOff,
      summary:
        'Privacy is engineered into our fulfillment pipeline. No product names, wellness claims, or Raftaar branding appear on the outer shipping carton or bank statement.',
      details: [
        'Outer unmarked kraft box ships under "PT Logistics Services".',
        'Tamper-evident inner induction seal ensures clinical hygiene and sterility.',
        'Confidential OTP/delivery handoff with zero marketing inserts outside.',
      ],
      metricLabel: 'Statement Descriptor',
      metricValue: 'PT Logistics',
    },
    {
      code: '05',
      badge: 'Clinical Advisory',
      title: 'Doctor Formulated & Standardized',
      icon: Stethoscope,
      summary:
        'Co-developed with registered BAMS and MD Ayurveda physicians to bridge classical texts (Charaka & Sushruta Samhita) with modern bio-assay standardization.',
      details: [
        'Each botanical is standardized to exact active marker percentages—never raw unmeasured powder.',
        'Dosage ratios are calibrated for daily cumulative safety and tolerability.',
        'Free 1-on-1 Ayurvedic physician tele-consultation available for personalized regimens.',
      ],
      metricLabel: 'Formulation Board',
      metricValue: 'BAMS & MD (Ay.)',
    },
    {
      code: '06',
      badge: 'NABL Lab Verification',
      title: 'Heavy-Metal & Adulterant Free',
      icon: FlaskConical,
      summary:
        'Every raw extract and finished batch undergoes independent NABL-accredited 3rd-party laboratory screening before release.',
      details: [
        'ICP-MS screening confirms Lead, Arsenic, Mercury, and Cadmium are Below Detection Limit.',
        'GC-MS screening verifies 0% hidden synthetic pharmaceuticals.',
        'Microbial & stability testing ensures 24–36 month shelf potency without refrigeration.',
      ],
      metricLabel: 'Lab Accreditation',
      metricValue: 'NABL Certified',
    },
  ];

  const botanicalActives = [
    {
      name: 'Lavang (Syzygium aromaticum)',
      origin: 'Western Ghats, Kerala',
      standard: 'Standardized to ≥80% Eugenol',
      method: 'Steam-distilled cold fractionation',
      role: 'Gently modulates hypersensitive superficial nerve receptors for natural stamina and delay without numbness.',
    },
    {
      name: 'Pudina Satva (Mentha piperita)',
      origin: 'Himalayan Foothills',
      standard: '100% Pure Crystalline Menthol',
      method: 'Natural cryo-crystallization',
      role: 'Provides an immediate cooling micro-vascular stimulus that balances warmth and accelerates epidermal absorption.',
    },
    {
      name: 'Shuddha Shilajit',
      origin: 'High-Altitude Himalayas (>16,000 ft)',
      standard: '>75% Fulvic Acid + 84 Trace Minerals',
      method: 'Classical Agnitapi Shodhana (Triphala Decoction)',
      role: 'Supports mitochondrial ATP synthesis, free testosterone balance, and sustained physical recovery.',
    },
    {
      name: 'Ashwagandha (Withania somnifera)',
      origin: 'Nagaur, Rajasthan',
      standard: 'Full-Spectrum Root Extract (>5% Withanolides)',
      method: 'Aqueous green extraction (milk-free)',
      role: 'Lowers elevated cortisol (stress hormone) that triggers performance anxiety and premature fatigue.',
    },
    {
      name: 'Safed Musli (Chlorophytum borivilianum)',
      origin: 'Madhya Pradesh',
      standard: 'Standardized >40% Saponins',
      method: 'Hydro-alcoholic standardized extract',
      role: 'Classical Vajikarana rasayana supporting nitric-oxide-mediated blood flow and physical endurance.',
    },
    {
      name: 'Jaiphal & Akarkara',
      origin: 'South India & Atlas Botanicals',
      standard: 'Standardized Myristicin & Pellitorine',
      method: 'Precision micro-emulsification',
      role: 'Synergistic Ayurvedic pair that enhances vascular tone and sustains prolonged neuromuscular control.',
    },
  ];

  const phases = [
    {
      step: '01',
      time: '0–10 Min',
      title: 'Targeted Micro-Absorption',
      desc: 'Standardized clove extract (Lavang) and Pudina Satva penetrate superficial epidermal layers to calm overactive nerve receptors without deadening sensation or firmness.',
    },
    {
      step: '02',
      time: '10–15 Min',
      title: 'Zero-Transfer Dry Finish',
      desc: 'The botanical matrix absorbs completely with zero sticky residue, ensuring zero partner transfer and full compatibility with latex condoms.',
    },
    {
      step: '03',
      time: 'Daily Vitality',
      title: 'Himalayan Shilajit & Adaptogens',
      desc: 'Purified via classical Agnitapi Shodhana with >75% Fulvic Acid and NABL 3rd-party lab testing for zero heavy metals, building baseline stamina over 3–6 weeks.',
    },
  ];

  const labTests = [
    {
      parameter: 'Heavy Metals (Pb, As, Hg, Cd)',
      method: 'ICP-MS (Inductively Coupled Plasma)',
      standard: 'Below Detection Limit (<0.1 ppm)',
      status: 'Passed Every Batch',
    },
    {
      parameter: 'Synthetic Numbing Agents (Lidocaine / Benzocaine)',
      method: 'GC-MS Screening',
      standard: '0.00% (Not Detected)',
      status: 'Verified Zero',
    },
    {
      parameter: 'Undeclared PDE-5 Inhibitors',
      method: 'LC-MS/MS Adulterant Assay',
      standard: '0.00% (Not Detected)',
      status: 'Verified Pure',
    },
    {
      parameter: 'Fulvic Acid Bio-Assay (Shilajit)',
      method: 'Gravimetric & UV-Vis Spectrophotometry',
      standard: '≥75% Active Fulvic Acid',
      status: 'Potency Certified',
    },
    {
      parameter: 'Microbial & Fungal Load',
      method: 'AYUSH Pharmacopoeia USP <61>/<62>',
      standard: 'Absent (E. coli, Salmonella, S. aureus)',
      status: 'Sterile Grade',
    },
    {
      parameter: 'Dermal pH & Latex Compatibility',
      method: 'Potentiometric pH & Tensile Test',
      standard: 'pH 5.2–5.8 (Skin Neutral)',
      status: 'Dermatologically Safe',
    },
  ];

  const scienceFaqs = [
    {
      q: 'Why is botanical micro-absorption better than Lidocaine sprays?',
      a: 'Lidocaine and Benzocaine are synthetic local anaesthetics that block sodium channels completely—causing total numbness, loss of pleasure, and frequent loss of erection firmness. Raftaar uses standardized Eugenol (from Lavang) and Menthol (from Pudina) to gently raise the sensory threshold without numbing, so you stay fully present and in control.',
    },
    {
      q: 'How is Himalayan Shilajit purified without losing Fulvic Acid?',
      a: 'Raw rock Shilajit contains soil impurities and heavy metals. We purify our resin using the classical Ayurvedic Agnitapi Shodhana process—dissolving and filtering it repeatedly through Triphala decoction and pure spring water under controlled low heat, preserving >75% Fulvic Acid while removing all contaminants.',
    },
    {
      q: 'Can I use Raftaar topical sprays or gels with condoms?',
      a: 'Yes. Because our topical formulations are water-miscible and petroleum-free, once absorbed (after 10 minutes) they do not degrade natural rubber latex or polyisoprene condoms.',
    },
    {
      q: 'Are Raftaar daily capsules safe for long-term use?',
      a: 'All oral vitality capsules are 100% Ayurvedic, non-hormonal, and free from steroids or synthetic stimulants. Each batch is NABL-tested for heavy metals and microbial safety. For individuals with pre-existing cardiac or renal conditions, we recommend a quick complimentary consult with our BAMS physicians.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar onOpenCart={() => setIsCartOpen(true)} />

      {/* Compact Header */}
      <div className="bg-white border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[#5C5954] mb-1">
            <Link href="/" className="hover:text-[#C81E25]">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-[#8E8980]" />
            <span className="font-semibold text-[#111111]">Ayurvedic Science</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                Ayurvedic Science &amp; Lab Standards
              </h1>
              <p className="text-xs sm:text-sm text-[#5C5954] mt-0.5">
                In-depth clinical pharmacology, standardized botanicals, and NABL 3rd-party batch verification.
              </p>
            </div>
            <Link
              href="/catalog"
              className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors w-fit"
            >
              <span>Shop Formulations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <main className="flex-1 w-full">
        {/* Quick Overview Strip */}
        <AeroTechnologyGrid />

        {/* Detailed Clinical Pillars */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1">
                Deep Dive
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                The 6 Pillars of Raftaar Formulation Science
              </h2>
              <p className="text-xs sm:text-sm text-[#5C5954] mt-1 max-w-2xl">
                Every standard above is backed by measurable pharmacological benchmarks, clean-label exclusions, and independent lab verification.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#1F5E43] bg-white border border-[#E6E2DA] px-3.5 py-2 rounded-full w-fit font-semibold shrink-0">
              <FileCheck className="w-4 h-4" />
              <span>0% Lidocaine &bull; 0% Heavy Metals</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {detailedPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.code}
                  className="bg-white rounded-2xl border border-[#E6E2DA] p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-[#D5CFC4] transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#F1EFEA] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5 text-[#111111]" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C81E25]">
                            {pillar.code} &bull; {pillar.badge}
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-[#111111] leading-snug">
                            {pillar.title}
                          </h3>
                        </div>
                      </div>
                      <div className="text-right shrink-0 hidden sm:block">
                        <p className="text-[10px] uppercase tracking-wider text-[#8E8980] font-semibold">
                          {pillar.metricLabel}
                        </p>
                        <p className="text-xs font-bold text-[#111111] bg-[#F8F7F4] border border-[#E6E2DA] px-2.5 py-1 rounded-full mt-0.5">
                          {pillar.metricValue}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#3A3834] leading-relaxed">
                      {pillar.summary}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {pillar.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#5C5954] leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1F5E43] shrink-0 mt-0.5" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Botanicals & Bio-Assay Matrix */}
        <section className="bg-white border-y border-[#E6E2DA] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1">
                  Standardized Actives
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                  Key Botanicals &amp; Bio-Assay Potency
                </h2>
                <p className="text-xs sm:text-sm text-[#5C5954] mt-1 max-w-2xl">
                  We never use raw, unstandardized herbal dust. Every extract is assayed for its primary active phytochemical before blending.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs text-[#111111] bg-[#F8F7F4] border border-[#E6E2DA] px-3.5 py-2 rounded-full w-fit font-semibold shrink-0">
                <Leaf className="w-4 h-4 text-[#1F5E43]" />
                <span>Single-Origin Sourced</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {botanicalActives.map((herb) => (
                <div
                  key={herb.name}
                  className="rounded-2xl bg-[#F8F7F4] border border-[#E6E2DA] p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5C5954]">
                        {herb.origin}
                      </span>
                      <span className="text-[10px] font-bold text-[#1F5E43] bg-white border border-[#E6E2DA] px-2.5 py-0.5 rounded-full">
                        {herb.standard}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#111111]">{herb.name}</h3>
                    <p className="text-xs text-[#5C5954] leading-relaxed">{herb.role}</p>
                  </div>
                  <div className="pt-3 border-t border-[#E6E2DA] text-[11px] text-[#5C5954]">
                    <span className="font-semibold text-[#111111]">Extraction: </span>
                    {herb.method}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Phase Clinical Protocol */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1">
              Clinical Protocol
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
              How our botanicals work in real time
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {phases.map((p) => (
              <div
                key={p.step}
                className="bg-white rounded-2xl border border-[#E6E2DA] p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#C81E25]">{p.step}</span>
                    <span className="text-[11px] font-medium text-[#5C5954] bg-[#F1EFEA] px-2.5 py-0.5 rounded-full">
                      {p.time}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#111111]">{p.title}</h3>
                  <p className="text-xs text-[#5C5954] leading-relaxed">{p.desc}</p>
                </div>
                <div className="pt-3 border-t border-[#E6E2DA] flex items-center gap-1.5 text-[11px] font-semibold text-[#1F5E43]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Clinically Verified</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* NABL Lab Testing Table */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1">
                Quality Assurance
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                NABL Batch Verification Matrix
              </h2>
              <p className="text-xs sm:text-sm text-[#5C5954] mt-1">
                Every production lot must pass all 6 analytical checkpoints before packaging.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#111111] bg-white border border-[#E6E2DA] px-3.5 py-2 rounded-full w-fit font-semibold shrink-0">
              <Microscope className="w-4 h-4 text-[#C81E25]" />
              <span>ISO/IEC 17025 Accredited Labs</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6E2DA] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E2DA] bg-[#F8F7F4] text-[11px] uppercase tracking-wider text-[#5C5954]">
                    <th className="py-3.5 px-5 font-semibold">Test Parameter</th>
                    <th className="py-3.5 px-5 font-semibold">Analytical Method</th>
                    <th className="py-3.5 px-5 font-semibold">Raftaar Benchmark</th>
                    <th className="py-3.5 px-5 font-semibold">Batch Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DA] text-xs">
                  {labTests.map((row) => (
                    <tr key={row.parameter} className="hover:bg-[#F8F7F4]/60 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-[#111111]">{row.parameter}</td>
                      <td className="py-3.5 px-5 text-[#5C5954]">{row.method}</td>
                      <td className="py-3.5 px-5 text-[#111111] font-medium">{row.standard}</td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1F5E43] bg-[#F1EFEA] px-2.5 py-1 rounded-full whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3" />
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Science FAQs */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-14 space-y-5">
          <div className="text-center space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25]">
              Clinical Q&amp;A
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
              Formulation &amp; Safety Questions
            </h2>
          </div>

          <div className="space-y-3">
            {scienceFaqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E6E2DA] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-[#111111]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5C5954] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-4 pt-0 text-xs sm:text-sm text-[#5C5954] leading-relaxed border-t border-[#E6E2DA]/60">
                      <p className="pt-3">{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors"
            >
              <span>Explore All Formulations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/formulations"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white border border-[#E6E2DA] hover:border-[#111111] text-[#111111] text-xs font-semibold transition-colors"
            >
              <span>Build a Custom Routine</span>
            </Link>
          </div>
        </section>
      </main>

      <AeroFooter />
      <WhatsAppChatButton />
    </div>
  );
}
