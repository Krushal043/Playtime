'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  BookOpen, 
  Clock, 
  ArrowRight, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  UserCheck, 
  Filter,
  ChevronRight,
  TrendingUp,
  Stethoscope
} from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '@/data/blogPosts';
import AeroNavbar from '@/components/AeroNavbar';
import AeroFooter from '@/components/AeroFooter';
import AgeVerificationModal from '@/components/AgeVerificationModal';
import DoctorConsultationDrawer from '@/components/DoctorConsultationDrawer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppChatButton from '@/components/WhatsAppChatButton';
import MobileAutoCarousel from '@/components/MobileAutoCarousel';

export default function BlogHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDoctorDrawerOpen, setIsDoctorDrawerOpen] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const categories = [
    'All',
    'Ayurvedic Science',
    'Stamina & Longevity',
    'Couples & Intimacy',
    'Discreet Healthcare'
  ];

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
      const matchesSearch = 
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const featuredPost = BLOG_POSTS[0];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col font-sans selection:bg-[#C81E25] selection:text-white">
      
      {/* Age Verification Gate */}
      <AgeVerificationModal />

      {/* Primary Storefront Navbar */}
      <AeroNavbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDoctor={() => setIsDoctorDrawerOpen(true)}
      />

      {/* Main Journal Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
          <Link href="/" className="hover:text-[#EB1B23] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="text-[#0A0A0A] font-bold">Clinical Journal</span>
        </nav>

        {/* Hero Section Header */}
        <div className="mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-slate-200/80 pb-8">
          <div className="space-y-3 max-w-2xl">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200/90 shadow-2xs">
              <BookOpen className="w-3.5 h-3.5 text-[#EB1B23]" />
              <span className="text-[11px] font-black uppercase tracking-wider text-[#0A0A0A]">
                Peer-Reviewed Clinical Journal &bull; Medical Insights
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-slate-500">Doctor Verified</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0A0A0A] tracking-tight leading-tight">
              Intimate Wellness &amp; Science Journal
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Evidence-based Ayurvedic breakdowns, clinical research analyses, and candid medical guides for climax control, core vitality, and couples intimacy.
            </p>
          </div>

          {/* Quick Doctor Consultation Button */}
          <button
            type="button"
            onClick={() => setIsDoctorDrawerOpen(true)}
            className="shrink-0 self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Stethoscope className="w-4 h-4 text-[#EB1B23]" />
            <span>Consult BAMS Doctor</span>
          </button>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                    isActive
                      ? 'bg-[#0A0A0A] text-white shadow-xs'
                      : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80 hover:text-[#0A0A0A] shadow-2xs'
                  }`}
                >
                  {cat === 'All' ? 'All Articles' : cat}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clinical topics..."
              className="w-full bg-white border border-slate-200/90 rounded-full pl-9 pr-4 py-2 text-xs font-medium text-[#0A0A0A] placeholder-slate-400 focus:outline-none focus:border-[#EB1B23] focus:ring-2 focus:ring-[#EB1B23]/20 shadow-2xs transition-all"
            />
          </div>
        </div>

        {/* ========================================================
            FEATURED EDITOR'S PICK HERO SPOTLIGHT
           ======================================================== */}
        {selectedCategory === 'All' && !searchQuery && featuredPost && (
          <div className="mb-14">
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="group relative rounded-[2.5rem] bg-white border border-slate-200/80 p-6 sm:p-8 lg:p-10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col lg:flex-row items-center justify-between gap-8 overflow-hidden block"
            >
              {/* Left Content Area */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#EB1B23]/10 text-[#EB1B23] border border-[#EB1B23]/20">
                    Editor&apos;s Featured Pick
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${featuredPost.categoryColor}`}>
                    {featuredPost.category}
                  </span>
                  <span className="text-xs font-bold text-slate-400">&bull;</span>
                  <span className="text-xs font-bold text-slate-500">{featuredPost.readTime}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0A0A0A] tracking-tight group-hover:text-[#EB1B23] transition-colors leading-tight">
                  {featuredPost.title}
                </h2>

                <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-2xl">
                  {featuredPost.excerpt}
                </p>

                {/* Key takeaways bullet pills */}
                <div className="space-y-1.5 pt-1">
                  {featuredPost.content.keyTakeaways.slice(0, 2).map((takeaway, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{takeaway}</span>
                    </div>
                  ))}
                </div>

                {/* Author Info & CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 shrink-0">
                      <Image
                        src={featuredPost.author.avatar}
                        alt={featuredPost.author.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-black text-[#0A0A0A]">{featuredPost.author.name}</p>
                      <p className="text-[11px] text-slate-400 font-medium">{featuredPost.author.role}</p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A0A0A] group-hover:bg-[#EB1B23] text-white text-xs font-black uppercase tracking-wider transition-all shadow-sm">
                    <span>Read Protocol</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>

              {/* Right Hero Image */}
              <div className="relative w-full lg:w-[480px] h-64 sm:h-80 rounded-2xl overflow-hidden shrink-0 shadow-md">
                <Image
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 480px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-black">
                  Published {featuredPost.publishedDate}
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* ========================================================
            GRID OF ARTICLES
           ======================================================== */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight">
              {selectedCategory === 'All' ? 'Latest Clinical Articles' : `${selectedCategory} Protocols`}
            </h3>
            <span className="text-xs font-bold text-slate-400">
              Showing {filteredPosts.length} article{filteredPosts.length !== 1 ? 's' : ''}
            </span>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8 space-y-3">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-base font-black text-[#0A0A0A]">No articles found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No matching guides were found for &quot;{searchQuery}&quot;. Try adjusting your keywords or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-2 px-4 py-2 rounded-full bg-[#0A0A0A] text-white text-xs font-black cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <MobileAutoCarousel
              desktopGridClass="md:grid md:grid-cols-2 lg:grid-cols-3"
              breakpoint="md"
              intervalMs={4000}
              headerLeft={
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5954]">
                  Swipe or Tap Arrows
                </span>
              }
            >
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="group rounded-[2rem] bg-white border border-slate-200/80 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer"
                >
                  <Link href={`/blog/${post.slug}`} className="block">
                    {/* Thumbnail Image */}
                    <div className="relative w-full h-52 overflow-hidden bg-slate-100">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                      {/* Category Badge */}
                      <div className="absolute top-3.5 left-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-xs backdrop-blur-md ${post.categoryColor}`}>
                          {post.category}
                        </span>
                      </div>

                      {/* Read time badge */}
                      <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                        <Clock className="w-3 h-3 text-white/80" />
                        <span>{post.readTime}</span>
                      </div>
                    </div>

                    {/* Body Content */}
                    <div className="p-6 space-y-2.5">
                      <span className="text-[11px] font-bold text-slate-400">
                        {post.publishedDate}
                      </span>

                      <h3 className="text-base sm:text-lg font-black text-[#0A0A0A] leading-snug line-clamp-2 group-hover:text-[#EB1B23] transition-colors">
                        {post.title}
                      </h3>

                      <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </Link>

                  {/* Author Footer & Read Link */}
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                        <Image
                          src={post.author.avatar}
                          alt={post.author.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-[#0A0A0A] truncate leading-tight">
                          {post.author.name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate leading-tight">
                          {post.author.role.split(',')[0]}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-black text-[#0A0A0A] group-hover:text-[#EB1B23] group-hover:translate-x-0.5 transition-all"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </MobileAutoCarousel>
          )}
        </div>

        {/* ========================================================
            DOCTOR CONSULTATION CALLOUT STRIP
           ======================================================== */}
        <div className="rounded-2xl bg-[#111111] p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 border border-neutral-800">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-white/10 text-neutral-200 border border-white/15">
              Free &bull; 100% Confidential Consultation
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Have Specific Timing or Stamina Questions?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Connect privately with certified BAMS Ayurvedic sexologists and healthcare advisors. Receive tailored dosages and protocol guidance with complete discretion.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDoctorDrawerOpen(true)}
            className="shrink-0 px-6 py-3 rounded-full bg-[#C81E25] hover:bg-[#A6161C] text-white text-xs font-semibold tracking-wide transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Stethoscope className="w-4 h-4" />
            <span>Consult Doctor Now</span>
          </button>
        </div>

      </main>

      {/* Primary Storefront Footer */}
      <AeroFooter />

      {/* Floating WhatsApp Quick Consultation */}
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
