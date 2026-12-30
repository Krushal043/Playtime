import React from 'react';

export function Skeleton({
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`skeleton-shimmer bg-[#EAE7E0] rounded-xl ${className}`}
      {...props}
    />
  );
}

export function TopLoadingBar() {
  return (
    <div className="fixed top-0 inset-x-0 z-[100] h-0.5 w-full overflow-hidden bg-transparent pointer-events-none">
      <div className="h-full w-1/2 bg-[#C81E25] animate-[marquee_1.6s_linear_infinite]" />
    </div>
  );
}

/* ============================================================
   SHARED SECTION SKELETONS
   ============================================================ */

export function NavbarSkeleton() {
  return (
    <div className="w-full">
      <div className="w-full bg-[#111111] border-b border-neutral-800 py-2 px-4 flex justify-center">
        <Skeleton className="h-3 w-72 rounded-full bg-neutral-800" />
      </div>
      <div className="w-full bg-[#111111] border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-32 sm:w-40 rounded-lg bg-neutral-800" />
          <div className="hidden lg:flex items-center gap-6">
            <Skeleton className="h-9 w-64 rounded-full bg-neutral-800" />
            <div className="flex gap-4">
              <Skeleton className="h-4 w-14 rounded bg-neutral-800" />
              <Skeleton className="h-4 w-20 rounded bg-neutral-800" />
              <Skeleton className="h-4 w-14 rounded bg-neutral-800" />
              <Skeleton className="h-4 w-14 rounded bg-neutral-800" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-full hidden sm:block bg-neutral-800" />
            <Skeleton className="h-9 w-20 rounded-full bg-neutral-800" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <section className="w-full bg-white border-b border-[#E6E2DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="h-3.5 w-44 rounded-full" />
            <Skeleton className="h-10 sm:h-14 w-11/12 rounded-xl" />
            <Skeleton className="h-10 sm:h-14 w-3/4 rounded-xl" />
            <Skeleton className="h-4 w-full max-w-lg rounded" />
            <Skeleton className="h-4 w-4/5 max-w-md rounded" />
            <div className="grid grid-cols-2 sm:flex gap-3 pt-2">
              <Skeleton className="h-11 w-full sm:w-44 rounded-full" />
              <Skeleton className="h-11 w-full sm:w-44 rounded-full" />
            </div>
            <div className="pt-4 border-t border-[#E6E2DA] flex gap-6">
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-4 w-28 rounded hidden sm:block" />
            </div>
          </div>
          <div className="hidden lg:block lg:col-span-5">
            <Skeleton className="w-full aspect-[4/3.8] rounded-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryBarSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
      <div className="flex items-center sm:justify-center gap-2 overflow-hidden">
        <Skeleton className="h-9 w-32 rounded-full shrink-0" />
        <Skeleton className="h-9 w-28 rounded-full shrink-0" />
        <Skeleton className="h-9 w-32 rounded-full shrink-0" />
        <Skeleton className="h-9 w-28 rounded-full shrink-0" />
        <Skeleton className="h-9 w-28 rounded-full shrink-0" />
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white border border-[#E6E2DA] p-4 flex flex-col justify-between space-y-3.5">
      <div>
        <div className="flex justify-between items-center mb-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>
        <Skeleton className="w-full aspect-square rounded-xl" />
        <div className="mt-3.5 space-y-2">
          <Skeleton className="h-4 w-4/5 rounded" />
          <Skeleton className="h-3 w-3/5 rounded" />
          <div className="flex gap-1.5 pt-1">
            <Skeleton className="h-6 w-10 rounded-full" />
            <Skeleton className="h-6 w-10 rounded-full" />
            <Skeleton className="h-6 w-10 rounded-full" />
          </div>
        </div>
      </div>
      <div className="pt-3 border-t border-[#E6E2DA] flex items-center justify-between gap-2">
        <div className="space-y-1">
          <Skeleton className="h-5 w-16 rounded" />
          <Skeleton className="h-3 w-10 rounded" />
        </div>
        <Skeleton className="h-9 w-24 rounded-full" />
      </div>
    </div>
  );
}

export function VideoReelsSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <Skeleton className="h-3 w-36 rounded-full" />
          <Skeleton className="h-8 w-72 rounded-lg" />
          <Skeleton className="h-3.5 w-80 max-w-full rounded" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Skeleton className="aspect-[9/13] rounded-2xl" />
        <Skeleton className="aspect-[9/13] rounded-2xl hidden sm:block" />
        <Skeleton className="aspect-[9/13] rounded-2xl hidden lg:block" />
        <Skeleton className="aspect-[9/13] rounded-2xl hidden lg:block" />
      </div>
    </section>
  );
}

export function BundleBuilderSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
      <div className="max-w-xl mx-auto text-center space-y-2">
        <Skeleton className="h-3 w-40 mx-auto rounded-full" />
        <Skeleton className="h-8 w-72 mx-auto rounded-lg" />
        <Skeleton className="h-3.5 w-80 max-w-full mx-auto rounded" />
      </div>
      <div className="rounded-2xl bg-white border border-[#E6E2DA] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
          <Skeleton className="h-20 rounded-xl" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    </section>
  );
}

export function BentoCategoriesSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-36 rounded-full" />
        <Skeleton className="h-8 w-64 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Skeleton className="min-h-[220px] sm:aspect-[16/9.5] rounded-2xl" />
        <Skeleton className="min-h-[220px] sm:aspect-[16/9.5] rounded-2xl hidden md:block" />
        <Skeleton className="min-h-[220px] sm:aspect-[16/9.5] rounded-2xl hidden md:block" />
        <Skeleton className="min-h-[220px] sm:aspect-[16/9.5] rounded-2xl hidden md:block" />
      </div>
    </section>
  );
}

export function TechnologyGridSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-32 rounded-full" />
        <Skeleton className="h-8 w-64 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`rounded-2xl bg-white border border-[#E6E2DA] p-4 space-y-3 ${
              i > 0 ? 'hidden sm:block' : ''
            }`}
          >
            <Skeleton className="w-10 h-10 rounded-xl" />
            <Skeleton className="h-3.5 w-3/4 rounded" />
            <Skeleton className="h-3 w-full rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ReviewsSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
      <div className="flex justify-between items-end pb-4 border-b border-[#E6E2DA]">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32 rounded-full" />
          <Skeleton className="h-8 w-64 rounded-lg" />
        </div>
        <Skeleton className="h-14 w-44 rounded-2xl hidden sm:block" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={`rounded-2xl bg-white border border-[#E6E2DA] p-5 space-y-4 ${
              i > 0 ? 'hidden md:block' : ''
            }`}
          >
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-5/6 rounded" />
            <div className="pt-3 border-t border-[#E6E2DA] flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-3 w-28 rounded" />
                <Skeleton className="h-2.5 w-20 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TrustStripSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 pt-4 w-full">
      <div className="rounded-2xl bg-white border border-[#E6E2DA] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`flex items-center gap-3.5 ${i > 0 ? 'hidden sm:flex' : ''}`}>
            <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-32 rounded" />
              <Skeleton className="h-3 w-40 rounded" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FooterSkeleton() {
  return (
    <footer className="w-full bg-white border-t border-[#E6E2DA] py-12 px-4 sm:px-6 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="space-y-3">
          <Skeleton className="h-10 w-36 rounded-xl" />
          <Skeleton className="h-3 w-full rounded" />
          <Skeleton className="h-3 w-4/5 rounded" />
        </div>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2.5">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-3 w-32 rounded" />
            <Skeleton className="h-3 w-28 rounded" />
            <Skeleton className="h-3 w-36 rounded" />
          </div>
        ))}
      </div>
    </footer>
  );
}

/* ============================================================
   FULL PAGE SKELETONS (Used by every route's loading.tsx)
   ============================================================ */

export function HomePageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <HeroSkeleton />
      <CategoryBarSkeleton />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <Skeleton className="h-7 w-56 rounded-lg" />
            <Skeleton className="h-3.5 w-72 rounded" />
          </div>
          <Skeleton className="h-4 w-16 rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </section>
      <VideoReelsSkeleton />
      <BundleBuilderSkeleton />
      <BentoCategoriesSkeleton />
      <TechnologyGridSkeleton />
      <ReviewsSkeleton />
      <TrustStripSkeleton />
      <FooterSkeleton />
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <div className="hidden sm:flex w-full bg-white border-b border-[#E6E2DA] h-9 px-6 items-center">
        <Skeleton className="h-3.5 w-52 rounded" />
      </div>
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Mobile full-bleed / Desktop 6-slot 2-col grid */}
          <div className="lg:col-span-7">
            <Skeleton className="sm:hidden w-full h-[300px] rounded-none" />
            <div className="hidden sm:grid sm:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-2xl" />
              ))}
            </div>
          </div>

          {/* Right: Purchase & Tabs */}
          <div className="lg:col-span-5 space-y-5">
            <div className="sm:bg-white sm:rounded-2xl sm:p-6 sm:border sm:border-[#E6E2DA] space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-3.5 w-20 rounded" />
                <Skeleton className="h-3.5 w-16 rounded" />
              </div>
              <Skeleton className="h-7 w-4/5 rounded-lg" />
              <Skeleton className="h-4 w-3/5 rounded" />
              <Skeleton className="h-14 w-full rounded-xl" />
              <div className="flex sm:grid sm:grid-cols-3 gap-2">
                <Skeleton className="h-12 sm:h-16 w-28 sm:w-full rounded-full sm:rounded-xl" />
                <Skeleton className="h-12 sm:h-16 w-28 sm:w-full rounded-full sm:rounded-xl" />
                <Skeleton className="h-12 sm:h-16 w-28 sm:w-full rounded-full sm:rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Skeleton className="h-11 rounded-full" />
                <Skeleton className="h-11 rounded-full" />
              </div>
              <Skeleton className="h-10 w-full rounded-full" />
            </div>
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </div>
        <ReviewsSkeleton />
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function CatalogPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <div className="bg-white border-b border-[#E6E2DA] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-24 rounded" />
            <Skeleton className="h-7 w-48 rounded-lg" />
            <Skeleton className="h-3 w-72 rounded" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-56 rounded-full" />
            <Skeleton className="h-9 w-36 rounded-full" />
          </div>
        </div>
      </div>
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl p-5 border border-[#E6E2DA] space-y-5">
            <Skeleton className="h-5 w-24 rounded" />
            <Skeleton className="h-36 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </aside>
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function BlogPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10 w-full">
        <div className="space-y-3 max-w-2xl">
          <Skeleton className="h-5 w-48 rounded-full" />
          <Skeleton className="h-10 w-4/5 rounded-xl" />
          <Skeleton className="h-4 w-full rounded" />
        </div>
        <Skeleton className="h-72 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl bg-white border border-[#E6E2DA] overflow-hidden p-4 space-y-3">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-3 w-full rounded" />
              <Skeleton className="h-3 w-2/3 rounded" />
            </div>
          ))}
        </div>
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function BlogPostSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 w-full">
        <Skeleton className="h-4 w-48 rounded" />
        <Skeleton className="h-10 w-11/12 rounded-xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-4/5 rounded" />
        </div>
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function AccountPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-6 w-full">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="flex gap-3">
          <Skeleton className="h-10 w-32 rounded-full" />
          <Skeleton className="h-10 w-32 rounded-full" />
          <Skeleton className="h-10 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function CheckoutPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <div className="bg-white border-b border-[#E6E2DA] py-4 flex justify-center gap-6">
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-full" />
      </div>
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function OrderSuccessSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-8 py-10 space-y-6 w-full">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function PrivacyPolicySkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <NavbarSkeleton />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8 w-full">
        <div className="space-y-3 text-center">
          <Skeleton className="h-6 w-48 mx-auto rounded-full" />
          <Skeleton className="h-10 w-80 mx-auto rounded-xl" />
          <Skeleton className="h-4 w-96 max-w-full mx-auto rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </main>
      <FooterSkeleton />
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-100 flex">
      <TopLoadingBar />
      <aside className="hidden md:flex w-64 bg-[#0A0A0A] p-5 flex-col gap-4 shrink-0">
        <Skeleton className="h-10 w-36 rounded-xl bg-neutral-800" />
        <div className="space-y-2.5 pt-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl bg-neutral-800" />
          ))}
        </div>
      </aside>
      <main className="flex-1 p-6 space-y-6">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-2xl" />
      </main>
    </div>
  );
}
