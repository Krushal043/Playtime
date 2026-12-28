import type { Metadata } from 'next';
import AccountClient from './AccountClient';

export const metadata: Metadata = {
  title: 'My Account & Confidential Orders | Raftaar Luxury Wellness',
  description:
    'Manage your confidential delivery addresses, view discreet order history, and update privacy preferences with Raftaar.',
  openGraph: {
    title: 'My Account & Confidential Orders | Raftaar',
    description: 'Manage confidential orders, addresses, and delivery preferences.',
    url: 'https://raftaar.in/account',
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: 'https://raftaar.in/account',
  },
};

export default function AccountPage() {
  return <AccountClient />;
}
