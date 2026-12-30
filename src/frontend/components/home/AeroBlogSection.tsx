'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  BookOpen, 
  Clock, 
  ArrowRight, 
  ArrowLeft,
  ArrowUpRight,
  X, 
  CheckCircle2, 
  Sparkles, 
  Heart,
  ShoppingBag, 
  Star,
  Bookmark,
  Share2
} from 'lucide-react';
import { Product, ProductPack } from '@/shared/types';
import { LAUNCH_PRODUCTS } from '@/shared/data/products';
import { useScrollReveal } from '@/frontend/hooks/useScrollReveal';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: 'Ayurvedic Science' | 'Stamina & Longevity' | 'Couples & Intimacy' | 'Discreet Healthcare';
  categoryColor: string;
  excerpt: string;
  readTime: string;
  publishedDate: string;
  image: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  content: {
    intro: string;
    keyTakeaways: string[];
    sections: {
      heading: string;
      body: string;
    }[];
    conclusion: string;
  };
  featuredProductId?: string;
  featuredProductName?: string;
  featuredProductPrice?: number;
  featuredProductImage?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'science-of-micro-absorption-vs-lidocaine',
    title: 'The Science of Micro-Absorption: Why Botanical Formulations Outperform Synthetic Lidocaine',
    category: 'Ayurvedic Science',
    categoryColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    excerpt: 'Traditional delay sprays use harsh chemical anesthetics that numb both partners. Here is how Ayurvedic clove extract (Lavang) and Pudina Satva desensitize hyper-responsive nerves naturally.',
    readTime: '4 min read',
    publishedDate: 'Oct 10, 2026',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&auto=format&fit=crop&q=80',
    author: {
      name: 'Dr. Vikramaditya Rao',
      role: 'BAMS, Ayurvedic Sexologist & Urologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    },
    featuredProductId: 'pt-extend-spray',
    featuredProductName: 'Extend Long Last Delay Spray (50g)',
    featuredProductPrice: 499,
    featuredProductImage: 'https://images.unsplash.com/photo-1608248597358-1e4e69d7634f?w=600&auto=format&fit=crop&q=80',
    content: {
      intro: 'For decades, men seeking to extend their intimate endurance have relied on synthetic topical anesthetics like lidocaine and benzocaine. While effective at dampening sensation, they often introduce an unwelcome consequence: complete numbness, loss of erection firmness, and unintentional partner transfer during intimacy.',
      keyTakeaways: [
        'Synthetic anesthetics numb sensory nerve blocks indiscriminately, often leading to loss of firmness.',
        'Ayurvedic Eugenol (Lavang) and Pudina Satva selectively modulate tactile sensitivity without total numbness.',
        '10-minute micro-absorption technology leaves zero topical chemical residue for 100% partner comfort.'
      ],
      sections: [
        {
          heading: 'How Synthetic Lidocaine Interrupts Intimacy',
          body: 'Lidocaine works by blocking sodium channels along the nerve fibers. While this delays climax, it also shuts down pleasurable sensations entirely. Furthermore, unless thoroughly wiped, the chemical transfers to the partner upon contact, leading to numbness for both partners and disrupting arousal.'
        },
        {
          heading: 'The Ayurvedic Alternative: Standardized Eugenol Micro-Absorption',
          body: 'Playtime’s Extend spray utilizes cold-pressed Syzygium aromaticum (Clove Extract) standardized to >85% eugenol, combined with natural mentha leaf extracts. When applied in a fine metered spray, the micro-droplets penetrate the stratum corneum in 10 to 12 minutes, soothing overactive nerve endings without numbing underlying blood vessels or erector muscles.'
        },
        {
          heading: 'Clinical Protocol for Optimal Performance',
          body: 'Apply 2-3 sprays to the targeted sensitive area 10-15 minutes prior to intimacy. Once fully absorbed, the skin feels completely dry and smooth. There is zero greasy residue, zero strong medicinal odor, and complete safety for oral intimacy.'
        }
      ],
      conclusion: 'By shifting from chemical desensitizers to biological nerve-calming botanicals, men can achieve lasting control while preserving 100% of the mutual intimacy and pleasure.'
    }
  },
  {
    id: 'post-2',
    slug: 'himalayan-shilajit-cellular-energy-vitality',
    title: 'Himalayan Shilajit & 24K Gold: Cellular Mitochondria & Libido Restoration Explained',
    category: 'Stamina & Longevity',
    categoryColor: 'bg-amber-50 text-amber-800 border-amber-200',
    excerpt: 'Harvested from high-altitude Himalayan rock faces at 18,000+ feet, fulvic acid resin combined with Swarna Bhasma accelerates ATP production and counteracts chronic intimate fatigue.',
    readTime: '5 min read',
    publishedDate: 'Oct 08, 2026',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80',
    author: {
      name: 'Dr. Aarav Mehta',
      role: 'Men’s Health & Integrative Medicine Specialist',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80'
    },
    featuredProductId: 'pt-shilajit-gold',
    featuredProductName: 'Pure Himalayan Shilajit Gold Resin (20g)',
    featuredProductPrice: 999,
    featuredProductImage: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=600&auto=format&fit=crop&q=80',
    content: {
      intro: 'Modern stress, poor sleep, and nutritional depletion take a quiet toll on testosterone, bedroom stamina, and daytime vitality. In classical Ayurvedic texts like the Charaka Samhita, Shilajit is hailed as "Sthairya Karaka" — the ultimate mineral resin for physical endurance.',
      keyTakeaways: [
        'Fulvic acid (>75% concentration) acts as a high-potency cellular carrier, transporting 84+ trace minerals directly into cells.',
        'Swarna Bhasma (nanoparticle 24K Gold) supports neuro-endocrine balance and sustained vigour.',
        'NABL 3rd-party lab testing ensures strict 0% heavy metals (Lead, Mercury, Arsenic <0.01 ppm).'
      ],
      sections: [
        {
          heading: 'The Mitochondrial Engine: How Shilajit Increases ATP',
          body: 'Inside our cells, mitochondria generate Adenosine Triphosphate (ATP) — the raw currency of physical stamina. Shilajit’s rich fulvic and humic acids supercharge the electron transport chain, restoring ATP output and reducing lactic acid buildup during extended physical exertion.'
        },
        {
          heading: 'Why 24K Swarna Bhasma Matters',
          body: 'Traditional Ayurvedic alchemy combines pure Himalayan resin with incinerated micro-purified 24K gold foil (Swarna Bhasma). The nano-sized gold particles act as an adaptogenic catalyst, calming cortisol and enhancing blood flow to vital organs.'
        },
        {
          heading: 'How to Test Purity at Home',
          body: 'Authentic resin should dissolve 100% cleanly in lukewarm milk or water without leaving any sandy or grimy sediment. When held to a low flame, pure Shilajit bubbles without smoking or catching fire.'
        }
      ],
      conclusion: 'A single pea-sized serving (300mg to 500mg) dissolved in warm water or milk every morning systematically rebuilds baseline stamina, testosterone health, and vitality.'
    }
  },
  {
    id: 'post-3',
    slug: 'breaking-bedroom-anxiety-couples-intimacy-guide',
    title: 'Deconstructing Bedroom Performance Anxiety: A Modern Guide for Couples',
    category: 'Couples & Intimacy',
    categoryColor: 'bg-rose-50 text-rose-800 border-rose-200',
    excerpt: 'Performance pressure is the #1 psychological trigger for premature climax. Certified relationship educators share 4 science-backed exercises to synchronize intimacy and deepen connection.',
    readTime: '6 min read',
    publishedDate: 'Oct 04, 2026',
    image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&auto=format&fit=crop&q=80',
    author: {
      name: 'Priya & Rohan S.',
      role: 'Relationship & Intimate Wellness Educators',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80'
    },
    featuredProductId: 'pt-power-duo-bundle',
    featuredProductName: 'The Power Duo Kit (Extend + Shilajit)',
    featuredProductPrice: 1299,
    featuredProductImage: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&auto=format&fit=crop&q=80',
    content: {
      intro: 'Up to 40% of men report experiencing bedroom performance anxiety at some point in their lives. The cycle is well understood: the fear of finishing too quickly triggers sympathetic nervous system arousal, speeding up heart rate and inadvertently causing the exact premature climax the man feared.',
      keyTakeaways: [
        'Performance anxiety activates the sympathetic "fight or flight" reflex, directly triggering premature ejaculation.',
        'Sensate focus and synchronized breathing help ground both partners in tactile sensations rather than stopwatch timing.',
        'External support (like non-numbing delay formulations) breaks the cycle of psychological fear, restoring natural confidence.'
      ],
      sections: [
        {
          heading: 'The Sympathetic Trap: Adrenaline vs. Arousal',
          body: 'Climax control requires balanced parasympathetic activation — the "rest and digest" physiological state. When anxiety introduces adrenaline into the bloodstream, the autonomic nervous system accelerates reflex loops, making voluntary control nearly impossible.'
        },
        {
          heading: 'The "Start-Stop" and Sensate Focus Technique',
          body: 'Couples who deliberately shift their focus from goal-oriented performance to open-ended sensory exploration consistently report 3x greater intimate satisfaction. Practicing mindful breathing and pacing techniques eliminates the stopwatch pressure from the bedroom.'
        },
        {
          heading: 'Creating a Safe Dialogue',
          body: 'Speaking openly about timing and using modern wellness aids should be viewed as mutual care rather than a taboo flaw. When both partners embrace supportive wellness routines, intimacy transforms into a shared sanctuary of pleasure and trust.'
        }
      ],
      conclusion: 'Intimate stamina is both physiological and mental. By pairing proven Ayurvedic botanical support with empathetic communication, couples rediscover effortless intimacy.'
    }
  },
  {
    id: 'post-4',
    slug: 'discreet-packaging-banking-privacy-guarantee',
    title: 'Zero Awkward Encounters: How Blind Box Logistics Protects Your Privacy',
    category: 'Discreet Healthcare',
    categoryColor: 'bg-purple-50 text-purple-800 border-purple-200',
    excerpt: 'From unprinted plain cardboard boxes to neutral billing statements reading "PT Logistics", explore how we engineered complete confidentiality across 27,000+ PIN codes.',
    readTime: '3 min read',
    publishedDate: 'Sep 28, 2026',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80',
    author: {
      name: 'Playtime Clinical Panel',
      role: 'Confidential Patient Care & Fulfillment Team',
      avatar: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=200&auto=format&fit=crop&q=80'
    },
    featuredProductId: 'pt-extend-spray',
    featuredProductName: 'Extend Long Last Delay Spray (50g)',
    featuredProductPrice: 499,
    featuredProductImage: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
    content: {
      intro: 'The biggest friction in personal wellness is discretion. When ordering intimate care, customers deserve total peace of mind that roommates, family members, office colleagues, or delivery personnel will never know what is inside the parcel.',
      keyTakeaways: [
        'Outer packaging is 100% blind: unprinted plain brown corrugated cardboard with zero logos or descriptions.',
        'Shipping airway bills and invoices state only "PT Logistics Services" as the sender.',
        'Bank SMS and credit card transactions list a neutral descriptor without any adult keywords.'
      ],
      sections: [
        {
          heading: 'The 100% Blind Box Standard',
          body: 'Every order leaves our fulfillment center inside a plain corrugated box. No logos, no product names, no slogans, and no hints of the contents. Even the delivery driver cannot decipher what is inside.'
        },
        {
          heading: 'Discreet Billing Statement Protection',
          body: 'Whether paying via UPI, credit card, net banking, or debit card, the transaction statement appears as "PT LOGISTICS SERVICES". You can comfortably review your monthly bank statement without fear of unwanted questions.'
        },
        {
          heading: 'Real-Time Neutral Courier Tracking',
          body: 'Automated WhatsApp and SMS delivery alerts provide neutral shipment tracking links. Orders are dispatched with top tier courier partners reaching 27,000+ PIN codes with tamper-evident security tape.'
        }
      ],
      conclusion: 'Healthcare should be empowering and entirely private. Our multi-layer discretion guarantee ensures you can focus on your wellness with total confidence.'
    }
  }
];

interface AeroBlogSectionProps {
  onAddToCart?: (product: Product, pack: ProductPack) => void;
}

export default function AeroBlogSection({ onAddToCart }: AeroBlogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [featuredIndex, setFeaturedIndex] = useState<number>(0);
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const sectionRef = useScrollReveal<HTMLElement>();

  const categories = [
    'All',
    'Ayurvedic Science',
    'Stamina & Longevity',
    'Couples & Intimacy',
    'Discreet Healthcare'
  ];

  const filteredPosts = selectedCategory === 'All'
    ? BLOG_POSTS
    : BLOG_POSTS.filter((post) => post.category === selectedCategory);

  const activeFeaturedPost = filteredPosts[featuredIndex % filteredPosts.length] || BLOG_POSTS[0];

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFeaturedIndex((prev) => (prev === 0 ? filteredPosts.length - 1 : prev - 1));
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFeaturedIndex((prev) => (prev === filteredPosts.length - 1 ? 0 : prev + 1));
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuickBuy = (productId?: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!productId || !onAddToCart) return;
    const prod = LAUNCH_PRODUCTS.find((p) => p.id === productId);
    if (prod && prod.packs?.[0]) {
      onAddToCart(prod, prod.packs[0]);
    }
  };

  return (
    <section ref={sectionRef} id="blog-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full">
      
      {/* Outer Bento Container Shell matching luxury spatial UI */}
      <div className="reveal rounded-[2.5rem] bg-gradient-to-b from-[#f8f9fc] to-[#eef2f6] border border-slate-200/90 p-5 sm:p-7 lg:p-9 shadow-[0_10px_40px_-15px_rgba(10,10,10,0.06)] relative overflow-hidden">
        
        {/* ========================================================
            TOP SECTION HEADER & CATEGORY PILL FILTER BAR
           ======================================================== */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            {/* Top pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 border border-slate-200/90 shadow-2xs mb-2.5 animate-badge-pop">
              <BookOpen className="w-3.5 h-3.5 text-[#EB1B23]" />
              <span className="text-[11px] font-black uppercase tracking-wider text-[#0A0A0A]">
                Clinical Journal &bull; Peer-Reviewed Research
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-slate-500">Doctor Verified</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0A0A0A] tracking-tight">
              Intimate Wellness &amp; Science Journal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl font-medium">
              Doctor-backed guides, Ayurvedic research breakdowns, and candid advice for deeper intimacy and peak endurance.
            </p>
          </div>

          {/* Horizontal scrollable category pill chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setFeaturedIndex(0);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                  selectedCategory === cat
                    ? 'bg-[#0A0A0A] text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80 hover:text-[#0A0A0A] shadow-2xs'
                }`}
              >
                {cat === 'All' ? 'All Stories' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================
            BENTO GRID (Matching user reference layout)
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* ------------------------------------------------------
              LEFT TALL CARD: Featured Clinical Study Spotlight
              With 3D visual, frosted card & slider controls
             ------------------------------------------------------ */}
          <div className="lg:col-span-4 bg-white rounded-[2rem] p-6 sm:p-7 border border-slate-200/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between min-h-[580px] relative overflow-hidden group">
            
            {/* Card Header */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${activeFeaturedPost.categoryColor}`}>
                  {activeFeaturedPost.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs font-black shadow-2xs">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Clinical Study</span>
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight leading-snug">
                  {activeFeaturedPost.title}
                </h3>
                <div className="flex items-center gap-2 pt-1 text-xs text-slate-500 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-[#EB1B23]" />
                  <span>{activeFeaturedPost.readTime}</span>
                  <span>&bull;</span>
                  <span>{activeFeaturedPost.publishedDate}</span>
                </div>
              </div>
            </div>

            {/* Visual Center Stage: Hero Image + Layered Frosted Glass Card */}
            <div 
              onClick={() => setActiveArticle(activeFeaturedPost)}
              className="relative my-4 flex-1 flex flex-col items-center justify-center cursor-pointer min-h-[260px]"
            >
              {/* Thumbnail image with subtle float & shadow */}
              <div className="relative w-full h-52 rounded-2xl overflow-hidden transition-transform duration-700 ease-out group-hover:scale-105 shadow-md">
                <Image
                  src={activeFeaturedPost.image}
                  alt={activeFeaturedPost.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 35vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Frosted Glass Overlay Card (as shown in reference) */}
              <div className="w-full bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-white/90 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.08)] mt-2 transition-all group-hover:bg-white">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="relative w-5 h-5 rounded-full overflow-hidden border border-slate-300">
                    <Image
                      src={activeFeaturedPost.author.avatar}
                      alt={activeFeaturedPost.author.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <span className="text-[11px] font-black text-[#0A0A0A] truncate">
                    {activeFeaturedPost.author.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">&bull; Verified</span>
                </div>

                <p className="text-xs text-slate-600 font-medium line-clamp-2 leading-relaxed">
                  {activeFeaturedPost.excerpt}
                </p>

                {/* Interactive Action Row on Frosted Card */}
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                  <span className="text-xs font-black text-[#EB1B23] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Read Complete Protocol</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(activeFeaturedPost.id, e)}
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
                      title="Bookmark study"
                    >
                      <Heart 
                        className={`w-4 h-4 transition-colors ${
                          favorites[activeFeaturedPost.id] ? 'fill-[#EB1B23] text-[#EB1B23]' : 'text-slate-500 hover:text-[#EB1B23]'
                        }`} 
                      />
                    </button>

                    {activeFeaturedPost.featuredProductId && (
                      <button
                        type="button"
                        onClick={(e) => handleQuickBuy(activeFeaturedPost.featuredProductId, e)}
                        className="w-8 h-8 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
                        title="Add recommended product to cart"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Slider Navigation: [← Prev] 01 / 04 [Next →] */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handlePrevSlide}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                title="Previous article"
              >
                <ArrowLeft className="w-4 h-4 text-slate-700" />
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-[#0A0A0A] tracking-wider select-none">
                  0{((featuredIndex % filteredPosts.length) + 1)} / 0{filteredPosts.length}
                </span>
                <span className="text-[11px] font-bold text-slate-400">&bull; Clinical Series</span>
              </div>

              <button
                type="button"
                onClick={handleNextSlide}
                className="w-10 h-10 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-white shadow-md active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                title="Next article"
              >
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

          </div>

          {/* ------------------------------------------------------
              RIGHT SECTION: Top 2 Articles + Bottom Trending Clinical Series
             ------------------------------------------------------ */}
          <div className="lg:col-span-8 flex flex-col gap-6">

            {/* TOP ROW: Shilajit ATP Breakdown (Wide) + Anxiety Protocol (Compact) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
              
              {/* TOP LEFT WIDE CARD: Himalayan Shilajit Mitochondrial Breakdown */}
              <div 
                onClick={() => setActiveArticle(BLOG_POSTS[1])}
                className="sm:col-span-7 bg-white rounded-[2rem] p-6 sm:p-7 border border-slate-200/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden group cursor-pointer hover:shadow-[0_15px_35px_rgb(0,0,0,0.08)] transition-all min-h-[250px]"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-[260px]">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200">
                        Cellular Biology &bull; ATP Energy
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">&bull; 5 min</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight leading-tight">
                      Mitochondrial ATP &amp; 24K Shilajit
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      How Fulvic Acid (&gt;75%) and incinerated Swarna Bhasma accelerate ATP synthesis to counteract intimate fatigue.
                    </p>

                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Doctor Verified Protocol</span>
                      </span>
                    </div>
                  </div>

                  {/* Visual Image */}
                  <div className="relative w-36 h-28 sm:w-44 sm:h-32 shrink-0 self-center sm:self-auto rounded-2xl overflow-hidden shadow-md transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src={BLOG_POSTS[1].image}
                      alt={BLOG_POSTS[1].title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 160px, 180px"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100/90 text-xs font-bold text-slate-500 mt-2">
                  <span className="text-[#0A0A0A] font-black">By Dr. Aarav Mehta &bull; Men&apos;s Health</span>
                  <span className="text-[#EB1B23] font-black flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Read Deep Dive</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* TOP RIGHT COMPACT CARD: Couples Anxiety & Intimacy Protocol */}
              <div
                onClick={() => setActiveArticle(BLOG_POSTS[2])}
                className="sm:col-span-5 bg-white rounded-[2rem] p-6 border border-slate-200/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden group cursor-pointer hover:shadow-[0_15px_35px_rgb(0,0,0,0.08)] transition-all min-h-[250px]"
              >
                <div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200 mb-1.5">
                    <span>Couples Psychology &bull; 6 min</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-[#0A0A0A] tracking-tight leading-snug">
                    Deconstructing Bedroom Performance Anxiety
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    4 science-backed exercises to synchronize intimacy and deepen connection.
                  </p>
                </div>

                {/* Couple Image */}
                <div className="relative w-full h-24 my-1 rounded-xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                  <Image
                    src={BLOG_POSTS[2].image}
                    alt={BLOG_POSTS[2].title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                </div>

                {/* Bottom Action: Read Guide + Circular [↗] Button */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-black text-[#0A0A0A]">
                    Read Couples Guide
                  </span>
                  <div className="w-9 h-9 rounded-full bg-[#0A0A0A] group-hover:bg-[#EB1B23] text-white flex items-center justify-center transition-all shadow-md group-hover:rotate-45">
                    <ArrowUpRight className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>

            </div>

            {/* BOTTOM SECTION: Trending Clinical Series + 3 Branded Mini Cards (Enlarged) */}
            <div className="space-y-4">
              
              {/* Header row: Trending Clinical Guides + View all */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight">
                    Trending Clinical Formulations &amp; Guides
                  </h3>
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
                    Ayurvedic Formulations Backed by Double-Blind Clinical Protocol
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="text-xs font-bold text-slate-600 hover:text-[#EB1B23] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>View all articles</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Branded Color-Blocked Mini Cards - Enlarged Height & Prominence */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                {/* MINI CARD 1: Warm Terracotta Rose (#c87661) -> Lavang Spray Protocol */}
                <div 
                  onClick={() => setActiveArticle(BLOG_POSTS[0])}
                  className="bg-gradient-to-br from-[#c87661] to-[#b45d47] text-white rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group min-h-[290px]"
                >
                  {/* Top Bar: Title, Rating, Heart */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-black text-white truncate block">
                        Micro-Absorption
                      </span>
                      <span className="text-xs text-white/80 font-medium">Extend Delay Protocol</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black text-white">
                        <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>4.9</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite('mini-blog-1', e)}
                        className="w-7 h-7 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#EB1B23] flex items-center justify-center transition-all cursor-pointer"
                        title="Bookmark"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorites['mini-blog-1'] ? 'fill-[#EB1B23] text-[#EB1B23]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Center Image */}
                  <div className="relative w-full h-36 sm:h-40 my-3 rounded-2xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&auto=format&fit=crop&q=80"
                      alt="Lavang Delay Spray"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 220px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-black text-white">
                      Clinical Micro-Absorption
                    </span>
                  </div>

                  {/* Bottom Pill: Read 4 min + Action */}
                  <div className="w-full bg-white/25 hover:bg-white/35 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between text-xs font-black text-white transition-all">
                    <span>Read 4 Min &bull; ₹499</span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickBuy('pt-extend-spray', e)}
                      className="w-6 h-6 rounded-full bg-white text-[#c87661] flex items-center justify-center hover:scale-110 transition-transform shadow-2xs"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* MINI CARD 2: Luxury Jet Black (#0A0A0A) -> Shilajit Cellular Guide */}
                <div 
                  onClick={() => setActiveArticle(BLOG_POSTS[1])}
                  className="bg-gradient-to-br from-[#18191d] to-[#0A0A0A] border border-slate-800 text-white rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group min-h-[290px]"
                >
                  {/* Top Bar: Title, Rating, Heart */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-black text-white truncate block">
                        24K Gold Shilajit
                      </span>
                      <span className="text-xs text-slate-400 font-medium">Cellular Energy Guide</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-black text-white">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>5.0</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite('mini-blog-2', e)}
                        className="w-7 h-7 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#EB1B23] flex items-center justify-center transition-all cursor-pointer"
                        title="Bookmark"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorites['mini-blog-2'] ? 'fill-[#EB1B23] text-[#EB1B23]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Center Image */}
                  <div className="relative w-full h-36 sm:h-40 my-3 rounded-2xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src="https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&auto=format&fit=crop&q=80"
                      alt="Pure Himalayan Shilajit"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 220px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-black text-white">
                      ATP Synthesis
                    </span>
                  </div>

                  {/* Bottom Pill: Read 5 min + Action */}
                  <div className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between text-xs font-black text-white transition-all">
                    <span>Read 5 Min &bull; ₹999</span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickBuy('pt-shilajit-gold', e)}
                      className="w-6 h-6 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center hover:scale-110 transition-transform shadow-2xs"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* MINI CARD 3: Deep Slate Cerulean (#1e3a47) -> Couples Power Duo Protocol */}
                <div 
                  onClick={() => setActiveArticle(BLOG_POSTS[2])}
                  className="bg-gradient-to-br from-[#244b5c] to-[#16333f] text-white rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group min-h-[290px]"
                >
                  {/* Top Bar: Title, Rating, Heart */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-black text-white truncate block">
                        Power Duo Kit
                      </span>
                      <span className="text-xs text-white/80 font-medium">Couples Bedroom Ritual</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black text-white">
                        <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>4.9</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite('mini-blog-3', e)}
                        className="w-7 h-7 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#EB1B23] flex items-center justify-center transition-all cursor-pointer"
                        title="Bookmark"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorites['mini-blog-3'] ? 'fill-[#EB1B23] text-[#EB1B23]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Center Image */}
                  <div className="relative w-full h-36 sm:h-40 my-3 rounded-2xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&auto=format&fit=crop&q=80"
                      alt="Power Duo Bundle"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 220px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-black text-white">
                      Synchronized Pleasure
                    </span>
                  </div>

                  {/* Bottom Pill: Read 6 min + Action */}
                  <div className="w-full bg-white/25 hover:bg-white/35 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between text-xs font-black text-white transition-all">
                    <span>Read 6 Min &bull; ₹1,299</span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickBuy('pt-power-duo-bundle', e)}
                      className="w-6 h-6 rounded-full bg-white text-[#16333f] flex items-center justify-center hover:scale-110 transition-transform shadow-2xs"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================
          FULL ARTICLE READER MODAL
          Allows users to read complete verified clinical guides
         ======================================================== */}
      {activeArticle && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Modal Header */}
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${activeArticle.categoryColor}`}>
                  {activeArticle.category}
                </span>
                <span className="text-xs font-semibold text-slate-400">&bull;</span>
                <span className="text-xs font-bold text-slate-500">{activeArticle.readTime}</span>
              </div>

              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Article Body */}
            <div className="overflow-y-auto px-6 sm:px-10 py-6 space-y-6 text-[#0A0A0A]">
              
              {/* Article Title & Hero */}
              <div className="space-y-3">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0A0A0A] leading-tight">
                  {activeArticle.title}
                </h1>
                
                {/* Author Byline */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-300">
                    <Image
                      src={activeArticle.author.avatar}
                      alt={activeArticle.author.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-black text-[#0A0A0A]">{activeArticle.author.name}</p>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium">{activeArticle.author.role}</p>
                  </div>
                </div>
              </div>

              {/* Hero Image */}
              <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden shadow-md">
                <Image
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Key Clinical Takeaways Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#EB1B23]/10 border border-[#EB1B23]/30 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#EB1B23]">
                  <Sparkles className="w-4 h-4 text-[#EB1B23]" />
                  <span>Key Clinical Takeaways</span>
                </div>
                <ul className="space-y-2 text-xs text-[#0A0A0A] font-medium">
                  {activeArticle.content.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#EB1B23] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Article Content Intro */}
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {activeArticle.content.intro}
              </p>

              {/* Article Sections */}
              <div className="space-y-6 pt-2">
                {activeArticle.content.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-2">
                    <h3 className="text-base sm:text-lg font-black text-[#0A0A0A]">
                      {sec.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Conclusion */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Clinical Summary
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {activeArticle.content.conclusion}
                </p>
              </div>

              {/* Related Formulation Callout */}
              {activeArticle.featuredProductId && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0A0A0A] to-[#C4121A] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-[#EB1B23]/30">
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="px-2 py-0.5 rounded-full bg-[#EB1B23]/20 text-[#EB1B23] border border-[#EB1B23]/30 text-[10px] font-black uppercase tracking-wider">
                      Recommended Formulation
                    </span>
                    <h4 className="text-sm sm:text-base font-black text-white">
                      {activeArticle.featuredProductName}
                    </h4>
                    <p className="text-xs text-slate-300">
                      Standardized Ayurvedic protocol &bull; 100% Plain Box Delivery
                    </p>
                  </div>

                  <Link
                    href={`/products/${activeArticle.featuredProductId}`}
                    onClick={() => setActiveArticle(null)}
                    className="shrink-0 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#EB1B23] to-[#C4121A] hover:from-[#FF333B] hover:to-[#EB1B23] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>View Product</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

            </div>

            {/* Bottom Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">
                Playtime Clinical Editorial Review Board
              </span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="px-4 py-1.5 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-white text-xs font-black transition-colors cursor-pointer"
              >
                Done Reading
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
