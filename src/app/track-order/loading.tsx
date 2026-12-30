import { NavbarSkeleton, Skeleton } from '@/frontend/components/Skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      <NavbarSkeleton />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="text-center space-y-3">
          <Skeleton className="h-5 w-36 mx-auto rounded-full" />
          <Skeleton className="h-9 w-64 mx-auto rounded-xl" />
          <Skeleton className="h-4 w-80 max-w-full mx-auto rounded-lg" />
        </div>
        <div className="bg-white rounded-3xl border border-[#E6E2DA] p-6 sm:p-8 space-y-4">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </main>
    </div>
  );
}
