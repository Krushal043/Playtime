'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Tooltip from '@/frontend/components/common/Tooltip';
import LiquidHeart from '@/frontend/components/common/LiquidHeart';
import { 
  BookOpen, 
  Clock, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Share2, 
  Copy, 
  Check, 
  ShoppingBag, 
  Stethoscope, 
  ChevronRight,
  Heart,
  HelpCircle,
  PackageCheck
} from 'lucide-react';
import { BlogPost, BLOG_POSTS } from '@/shared/data/blogPosts';
import { LAUNCH_PRODUCTS } from '@/shared/data/products';
import { useCart } from '@/frontend/context/CartContext';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import AgeVerificationModal from '@/frontend/components/AgeVerificationModal';
import DoctorConsultationDrawer from '@/frontend/components/DoctorConsultationDrawer';
import CartDrawer from '@/frontend/components/CartDrawer';
import WhatsAppChatButton from '@/frontend/components/WhatsAppChatButton';
import MobileAutoCarousel from '@/frontend/components/MobileAutoCarousel';

interface BlogPostClientProps {
  post: BlogPost;
}

export default function BlogPostClient({ post }: BlogPostClientProps) {
  const { addToCart, isCartOpen, setIsCartOpen } = useCart();
  const [isDoctorDrawerOpen, setIsDoctorDrawerOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  // Find related articles (same category or others, excluding current)
  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  // Find associated product
  const recommendedProduct = post.featuredProductId
    ? LAUNCH_PRODUCTS.find((p) => p.id === post.featuredProductId)
    : undefined;

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleAddRecommendedToCart = () => {
    if (recommendedProduct && recommendedProduct.packs?.[0]) {
      addToCart(recommendedProduct, recommendedProduct.packs[0], 1);
      setIsCartOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col font-sans selection:bg-[#C81E25] selection:text-white">
      
      {/* 18+ Discretion Gate */}
      <AgeVerificationModal />

      {/* Main Navbar */}
      <AeroNavbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDoctor={() => setIsDoctorDrawerOpen(true)}
      />

      {/* Main Article Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-4 mb-6 text-xs font-semibold text-slate-500">
          <nav className="flex items-center gap-2">
            <Link href="/" className="hover:text-[#EB1B23] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <Link href="/blog" className="hover:text-[#EB1B23] transition-colors">
              Clinical Journal
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-[#0A0A0A] font-bold truncate max-w-[200px] sm:max-w-xs">
              {post.title}
            </span>
          </nav>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-slate-600 hover:text-[#EB1B23] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Articles</span>
          </Link>
        </div>

        {/* Article Header Card */}
        <header className="space-y-4 mb-8">
          
          {/* Metadata badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-xs ${post.categoryColor}`}>
              {post.category}
            </span>
            <span className="text-xs font-bold text-slate-400">&bull;</span>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
              <Clock className="w-3.5 h-3.5 text-[#EB1B23]" />
              <span>{post.readTime}</span>
            </div>
            <span className="text-xs font-bold text-slate-400">&bull;</span>
            <span className="text-xs font-bold text-slate-500">{post.publishedDate}</span>
            <span className="text-xs font-bold text-slate-400">&bull;</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>Doctor Reviewed</span>
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0A0A0A] tracking-tight leading-tight">
            {post.title}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {post.subtitle}
          </p>

          {/* Author Byline Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-300 shrink-0">
                <Image
                  src={post.author.avatar}
                  alt={post.author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-black text-[#0A0A0A]">{post.author.name}</p>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xs text-slate-500 font-medium">{post.author.role}</p>
                <p className="text-[11px] text-slate-400 font-medium line-clamp-1">{post.author.bio}</p>
              </div>
            </div>

            {/* Actions: Consult Doctor & Share */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setIsDoctorDrawerOpen(true)}
                className="px-3.5 py-1.5 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Stethoscope className="w-3.5 h-3.5 text-[#EB1B23]" />
                <span>Ask Doctor</span>
              </button>

              <Tooltip label={copiedLink ? 'Copied!' : 'Copy Article Link'} position="bottom">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  aria-label="Copy Article Link"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </Tooltip>

              <Tooltip label={isFavorite ? 'Bookmarked' : 'Bookmark Article'} position="bottom">
                <button
                  type="button"
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  aria-label="Bookmark"
                >
                  <LiquidHeart liked={isFavorite} className="w-4 h-4" fillColor="#EB1B23" strokeColor="#475569" />
                </button>
              </Tooltip>
            </div>
          </div>

        </header>

        {/* Hero Visual Image */}
        <div className="relative w-full h-72 sm:h-96 rounded-3xl overflow-hidden shadow-md mb-8 border border-slate-200/80">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 896px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-4 px-3.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
            {post.category} &bull; Clinical Science Protocol
          </span>
        </div>

        {/* Key Takeaways Callout Box */}
        <div className="rounded-2xl bg-gradient-to-br from-[#EB1B23]/10 via-[#EB1B23]/5 to-transparent border border-[#EB1B23]/30 p-5 sm:p-6 mb-8 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#EB1B23]">
            <Sparkles className="w-4 h-4 text-[#EB1B23]" />
            <span>Key Clinical Takeaways</span>
          </div>
          <ul className="space-y-2.5">
            {post.content.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0A0A0A] font-medium leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#EB1B23] shrink-0 mt-0.5" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Article Intro Body */}
        <div className="prose prose-slate max-w-none mb-8">
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium">
            {post.content.intro}
          </p>
        </div>

        {/* Main Article Sections */}
        <div className="space-y-8 mb-12">
          {post.content.sections.map((section, idx) => (
            <section key={idx} className="space-y-3 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
              <h2 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
                {section.body}
              </p>

              {section.subPoints && section.subPoints.length > 0 && (
                <ul className="space-y-2 pt-2 border-t border-slate-100">
                  {section.subPoints.map((point, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#EB1B23] shrink-0 mt-2" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Clinical Summary Box */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 mb-10 space-y-2 shadow-xs">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
            Clinical Summary &bull; Doctor Recommendation
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed font-medium">
            {post.content.conclusion || post.content.clinicalSummary}
          </p>
        </div>

        {/* ========================================================
            RECOMMENDED PRODUCT SPOTLIGHT CARD (1-Click Buy)
           ======================================================== */}
        {post.featuredProductId && (
          <div className="rounded-[2.5rem] bg-gradient-to-r from-[#0A0A0A] via-[#102027] to-[#C4121A] text-white p-6 sm:p-8 mb-12 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-3 text-center md:text-left max-w-md">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EB1B23]/20 text-[#EB1B23] border border-[#EB1B23]/30 text-[10px] font-black uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                <span>Doctor Recommended Formulation</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white">
                {post.featuredProductName}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                Formulated according to the clinical protocols detailed in this study. Standardized botanical actives with zero partner transfer and 100% plain box delivery.
              </p>

              <div className="flex items-center justify-center md:justify-start gap-3 pt-1">
                <span className="text-2xl font-black text-white">
                  ₹{post.featuredProductPrice}
                </span>
                {post.featuredProductOriginalPrice && (
                  <span className="text-sm font-semibold text-slate-400 line-through">
                    ₹{post.featuredProductOriginalPrice}
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                  In Stock &bull; Same-Day Dispatch
                </span>
              </div>
            </div>

            {/* Product Image & Direct Buy Actions */}
            <div className="flex flex-col items-center gap-4 shrink-0">
              {post.featuredProductImage && (
                <div className="relative w-36 h-28 rounded-2xl overflow-hidden shadow-md">
                  <Image
                    src={post.featuredProductImage}
                    alt={post.featuredProductName || 'Formulation'}
                    fill
                    className="object-cover"
                    sizes="144px"
                  />
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddRecommendedToCart}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#EB1B23] to-[#C4121A] hover:from-[#FF333B] hover:to-[#EB1B23] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Quick Add to Bag</span>
                </button>

                <Link
                  href={`/products/${post.featuredProductId}`}
                  className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-black transition-colors"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            FREQUENTLY ASKED QUESTIONS
           ======================================================== */}
        {post.content.faq && post.content.faq.length > 0 && (
          <div className="mb-12 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#EB1B23]">
              <HelpCircle className="w-4 h-4 text-[#EB1B23]" />
              <span>Frequently Asked Questions</span>
            </div>

            <div className="space-y-4 pt-2">
              {post.content.faq.map((item, idx) => (
                <div key={idx} className="space-y-1.5 border-b border-slate-100 pb-3 last:border-none">
                  <h4 className="text-sm font-black text-[#0A0A0A]">{item.q}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags Row */}
        <div className="flex flex-wrap items-center gap-2 mb-12">
          <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Tags:</span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* ========================================================
            RELATED CLINICAL GUIDES
           ======================================================== */}
        <div className="space-y-6 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-[#0A0A0A] tracking-tight">
              Related Clinical Protocols
            </h3>
            <Link
              href="/blog"
              className="text-xs font-bold text-[#EB1B23] hover:underline flex items-center gap-1"
            >
              <span>View all guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <MobileAutoCarousel
            desktopGridClass="md:grid md:grid-cols-3"
            breakpoint="md"
            intervalMs={4000}
            headerLeft={
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5954]">
                More Guides
              </span>
            }
          >
            {relatedPosts.map((rel) => (
              <Link
                key={rel.id}
                href={`/blog/${rel.slug}`}
                className="group rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div className="relative w-full h-36 rounded-xl overflow-hidden bg-slate-100">
                  <Image
                    src={rel.image}
                    alt={rel.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 250px"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-black/60 backdrop-blur-md text-white">
                    {rel.category}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-black text-[#0A0A0A] line-clamp-2 group-hover:text-[#EB1B23] transition-colors">
                    {rel.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{rel.excerpt}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                  <span>{rel.readTime}</span>
                  <span className="text-[#EB1B23] flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                    <span>Read</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </MobileAutoCarousel>
        </div>

      </main>

      {/* Footer */}
      <AeroFooter />

      {/* WhatsApp Advisor */}
      <WhatsAppChatButton />

      {/* Doctor Consultation Drawer */}
      <DoctorConsultationDrawer
        isOpen={isDoctorDrawerOpen}
        onClose={() => setIsDoctorDrawerOpen(false)}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

    </div>
  );
}
