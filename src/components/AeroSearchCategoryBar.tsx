'use client';

import React from 'react';
import { Search, Sparkles, Zap, Flame, Droplets, Heart, Stethoscope, SlidersHorizontal } from 'lucide-react';
import { CategoryType } from '@/types';

interface AeroSearchCategoryBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: CategoryType;
  onSelectCategory: (cat: CategoryType) => void;
  onOpenDoctor: () => void;
}

export default function AeroSearchCategoryBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onOpenDoctor,
}: AeroSearchCategoryBarProps) {
  const [isSticky, setIsSticky] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      // Sticky when scrolled past hero ~550px
      if (window.scrollY > 550) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const categories = [
    { id: 'all' as CategoryType, label: 'All Formulations', icon: Sparkles },
    { id: 'extend' as CategoryType, label: 'Climax & Delay', icon: Zap },
    { id: 'supplements' as CategoryType, label: 'Shilajit & Vitality', icon: Flame },
    { id: 'lubes' as CategoryType, label: 'Lubes & Glides', icon: Droplets },
    { id: 'couples' as CategoryType, label: 'Couples Kits', icon: Heart },
  ];

  return (
    <section className={`w-full transition-all duration-300 ${isSticky ? 'sticky top-16 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-md py-2.5' : 'max-w-7xl mx-auto px-4 sm:px-6 py-2'}`}>
      {/* Category Filter Pills */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto w-full py-1 scrollbar-none px-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-4 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-xs ${
                isSelected
                  ? 'bg-gradient-to-r from-[#0A0A0A] via-[#005f82] to-[#007BA7] text-white shadow-md ring-2 ring-[#007BA7]/40'
                  : 'bg-white/85 hover:bg-white border border-white/90 text-slate-700 hover:text-[#007BA7]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#38bdf8]' : 'text-slate-500'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}

        {/* Doctor Consultation Pill */}
        <button
          type="button"
          onClick={onOpenDoctor}
          className="px-4 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-emerald-800 shadow-xs"
        >
          <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
          <span>Doctor Consult</span>
        </button>
      </div>
    </section>
  );
}
