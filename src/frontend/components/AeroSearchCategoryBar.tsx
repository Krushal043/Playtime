'use client';

import React from 'react';
import { Sparkles, Zap, Flame, Droplets, Heart, Stethoscope } from 'lucide-react';
import { CategoryType } from '@/shared/types';
import GlidingTabs from '@/frontend/components/common/GlidingTabs';

interface AeroSearchCategoryBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: CategoryType;
  onSelectCategory: (cat: CategoryType) => void;
  onOpenDoctor: () => void;
}

export default function AeroSearchCategoryBar({
  selectedCategory,
  onSelectCategory,
  onOpenDoctor,
}: AeroSearchCategoryBarProps) {
  const [isSticky, setIsSticky] = React.useState(false);
  const [headerHeight, setHeaderHeight] = React.useState(94);

  React.useEffect(() => {
    const updatePosition = () => {
      const header = document.querySelector('header');
      if (header) {
        setHeaderHeight(Math.round(header.getBoundingClientRect().height));
      }
      setIsSticky(window.scrollY > 520);
    };
    updatePosition();
    window.addEventListener('scroll', updatePosition, { passive: true });
    window.addEventListener('resize', updatePosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, []);

  const categories = [
    { id: 'all' as CategoryType, label: 'All Formulations', icon: Sparkles },
    { id: 'extend' as CategoryType, label: 'Climax & Delay', icon: Zap },
    { id: 'supplements' as CategoryType, label: 'Shilajit & Vitality', icon: Flame },
    { id: 'lubes' as CategoryType, label: 'Lubes & Glides', icon: Droplets },
    { id: 'couples' as CategoryType, label: 'Couples Kits', icon: Heart },
  ];

  return (
    <section
      style={isSticky ? { top: `${headerHeight}px` } : undefined}
      className={`w-full transition-all duration-200 ${
        isSticky
          ? 'sticky z-40 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-[#E6E2DA] py-2.5 shadow-xs'
          : 'max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-nowrap items-center justify-between sm:justify-center gap-2.5 overflow-visible sm:overflow-x-auto scrollbar-none touch-auto px-1">
        <GlidingTabs
          items={categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return {
              id: cat.id,
              label: cat.label,
              icon: (
                <Icon
                  className={`w-3.5 h-3.5 transition-colors duration-200 ${
                    isSelected ? 'text-[#E85D63]' : 'text-[#7A756C]'
                  }`}
                />
              ),
            };
          })}
          activeId={selectedCategory}
          onChange={onSelectCategory}
          className="flex-nowrap gap-1.5 bg-[#EFECE6]/90 backdrop-blur-sm border border-[#E2DDD3] p-1.5 rounded-full shadow-[inset_0_1px_2px_rgba(17,17,17,0.05)]"
          buttonClassName="px-4 sm:px-5 py-2.5 text-xs sm:text-[13px] font-semibold rounded-full"
        />

        <button
          type="button"
          onClick={onOpenDoctor}
          className="shrink-0 px-5 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-1.5 bg-[#1F5E43]/10 hover:bg-[#1F5E43] border border-[#1F5E43]/25 text-[#1F5E43] hover:text-white shadow-2xs active:scale-[0.97]"
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>Doctor Consult</span>
        </button>
      </div>
    </section>
  );
}
