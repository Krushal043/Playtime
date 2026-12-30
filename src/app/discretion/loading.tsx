import React from 'react';
import {
  TopLoadingBar,
  NavbarSkeleton,
  PrivacyPolicySkeleton,
} from '@/frontend/components/Skeleton';

export default function Loading() {
  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] flex flex-col">
      <TopLoadingBar />
      <PrivacyPolicySkeleton />
    </div>
  );
}
