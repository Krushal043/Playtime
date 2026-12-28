import type { Metadata } from 'next';
import CatalogClient from './CatalogClient';

export const metadata: Metadata = {
  title: 'Catalog — All Ayurvedic Formulations | Raftaar',
  description:
    'Browse all Raftaar Ayurvedic intimate wellness products, delay sprays, Himalayan Shilajit Gold, and couples kits with 100% plain-box delivery.',
  alternates: {
    canonical: 'https://raftaar.in/catalog',
  },
};

export default function CatalogPage() {
  return <CatalogClient />;
}
