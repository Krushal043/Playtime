'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useDebounce } from '@/frontend/hooks/useDebounce';
import { AdminPageSkeleton } from '@/frontend/components/Skeleton';
import ExpandingSearchBar from '@/frontend/components/common/ExpandingSearchBar';
import GlidingTabs from '@/frontend/components/common/GlidingTabs';
import Tooltip from '@/frontend/components/common/Tooltip';
import SquashToggle from '@/frontend/components/common/SquashToggle';
import ProcessButton from '@/frontend/components/common/ProcessButton';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Settings,
  LogOut,
  ExternalLink,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  Eye,
  EyeOff,
  Trash2,
  Edit,
  Save,
  RefreshCw,
  Database,
  ShieldCheck,
  Sparkles,
  Zap,
  TrendingUp,
  DollarSign,
  Video,
  Film,
  Play,
  UploadCloud,
  RotateCcw,
  ChevronDown
} from 'lucide-react';
const CloudinaryMediaUpload = dynamic(() => import('@/frontend/components/admin/CloudinaryMediaUpload'), { ssr: false });
const CloudinaryMultiImageUpload = dynamic(() => import('@/frontend/components/admin/CloudinaryMultiImageUpload'), { ssr: false });
const CloudinaryMediaManager = dynamic(() => import('@/frontend/components/admin/CloudinaryMediaManager'), { ssr: false });
const TurnstileCaptcha = dynamic(() => import('@/frontend/components/TurnstileCaptcha'), { ssr: false });
import { DEFAULT_NAV_MENUS, DEFAULT_FEATURE_FLAGS } from '@/shared/types/cms';

interface ProductItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  basePrice: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  image: string;
  videoUrl?: string;
  images?: { url: string; label?: string; caption?: string }[];
  inStock: boolean;
  galleryText?: string;
  packs?: any[];
}

interface VideoItem {
  id: string;
  creatorName: string;
  creatorHandle: string;
  avatar: string;
  videoUrl: string;
  poster: string;
  rating: number;
  views: string;
  likes: string;
  quote: string;
  productName: string;
  productId: string;
  productPrice: number;
  productOriginalPrice: number;
  productImage: string;
  isPublished: boolean;
  sortOrder?: number;
}

interface OrderItem {
  orderId: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: any[];
  pricing: {
    subtotal: number;
    discount: number;
    shippingFee: number;
    totalAmount: number;
    promoCode?: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  tracking?: {
    courierPartner?: string;
    trackingNumber?: string;
  };
  returnInfo?: {
    reason?: string;
    requestedAt?: string;
    refundStatus?: 'none' | 'pending' | 'processed' | 'rejected';
    refundAmount?: number;
  };
  createdAt: string;
}

interface CouponItem {
  code: string;
  discountType: string;
  discountValue: number;
  minSpend: number;
  timesUsed: number;
  isActive: boolean;
}

export default function AdminClient() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [requires2fa, setRequires2fa] = useState(false);
  const [twoFaOtp, setTwoFaOtp] = useState('');
  const [twoFaToken, setTwoFaToken] = useState('');
  const [twoFaHint, setTwoFaHint] = useState('');
  const [adminTurnstileToken, setAdminTurnstileToken] = useState('');
  const [forgotMode, setForgotMode] = useState<'none' | 'request' | 'reset'>('none');
  const [resetOtp, setResetOtp] = useState('');
  const [resetOtpToken, setResetOtpToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetHint, setResetHint] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');

  // Active navigation tab & collapsible sidebar submenu groups
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'returns' | 'coupons' | 'customers' | 'abandoned' | 'reviews' | 'cms' | 'videos' | 'media' | 'flags' | 'errors' | 'database'>('overview');
  const [openMenuGroups, setOpenMenuGroups] = useState<Record<string, boolean>>({
    sales: true,
    catalog: true,
    content: false,
    system: false,
  });
  const toggleMenuGroup = (group: string) =>
    setOpenMenuGroups((prev) => ({ ...prev, [group]: !prev[group] }));

  // Data states
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [topSellingProducts, setTopSellingProducts] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [abandonedCarts, setAbandonedCarts] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [errorLogs, setErrorLogs] = useState<any[]>([]);
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<OrderItem | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const debouncedCustomerSearch = useDebounce(customerSearch, 250);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [cmsSettings, setCmsSettings] = useState<any>({
    promo_banner: {
      tickerText: '100% Plain Box: Discreet Box • Zero outer logos',
      couponCode: 'PLAY10',
      countdownHours: 4,
      countdownMinutes: 28,
    },
    hero_section: {
      heading1: 'Peak Intimate Endurance.',
      headingGreen: '100% Herbal.',
      headingGradient: 'Zero Numbness.',
      subtitle: 'Formulated with pure botanical clove, jaiphal and pure Himalayan Shilajit.',
    },
    nav_menus: DEFAULT_NAV_MENUS,
    marquee_items: [],
    faqs: [],
    testimonials: [],
    timeline_steps: [],
    standards_grid: [],
    footer_config: {
      email: 'care@raftaar.in',
      phone: '+91 800-RAFTAAR',
      workingHours: 'Daily 9:00 AM - 9:00 PM',
      companyName: 'Raftaar Ayurvedic Labs',
      companyAddress: 'Mumbai, MH, India',
      discreetNotice: 'All orders are packed in unmarked plain cartons with no product descriptions or brand identifiers.',
    },
  });
  const [cmsSubTab, setCmsSubTab] = useState<'menus' | 'marquee' | 'reviews' | 'faqs' | 'timeline' | 'standards' | 'footer' | 'banner'>('menus');

  // Filter states
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const debouncedOrderSearch = useDebounce(orderSearch, 350);
  const debouncedProductSearch = useDebounce(productSearch, 250);

  // Modals
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProductData, setNewProductData] = useState<any>({
    name: '',
    tagline: '',
    category: 'extend',
    basePrice: 499,
    originalPrice: 699,
    badge: 'New Release',
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451357/raftaar/images/aye5knuj7kz8jbs7lprc.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451358/raftaar/videos/ad3v3eelx7kyx7jrxtqo.mp4',
    galleryImagesText: '',
    description: 'Ayurvedic intimacy formula crafted for natural endurance and pure satisfaction.',
    inStock: true,
  });

  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [showAddVideoModal, setShowAddVideoModal] = useState(false);
  const [newVideoData, setNewVideoData] = useState<Partial<VideoItem>>({
    creatorName: '',
    creatorHandle: '@',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451372/raftaar/images/cilmslqz52bfzkbqfubb.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451358/raftaar/videos/ad3v3eelx7kyx7jrxtqo.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451392/raftaar/images/mk4xycju7mvfyewge0ic.jpg',
    rating: 5,
    views: '150K',
    likes: '12.4K',
    quote: '100% natural Ayurvedic formulation with remarkable results and zero numbness.',
    productName: 'Extend Delay Spray (50g)',
    productId: 'pt-extend-spray',
    productPrice: 799,
    productOriginalPrice: 1299,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451379/raftaar/images/lhsilu3itl77yo2g8i73.jpg',
    isPublished: true,
    sortOrder: 0,
  });

  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [newCouponData, setNewCouponData] = useState<any>({
    code: '',
    discountType: 'percentage',
    discountValue: 15,
    minSpend: 499,
    isActive: true,
  });

  const [fulfillmentModalOrder, setFulfillmentModalOrder] = useState<OrderItem | null>(null);
  const [courierPartner, setCourierPartner] = useState('BlueDart Air');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [newStatus, setNewStatus] = useState('dispatched');
  const [returnReasonInput, setReturnReasonInput] = useState('');
  const [refundStatusInput, setRefundStatusInput] = useState<'none' | 'pending' | 'processed' | 'rejected'>('pending');

  // Toast / feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Global Admin keyboard shortcuts: Esc closes topmost modal, Ctrl+K / '/' focuses search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedOrderDetail) {
          setSelectedOrderDetail(null);
        } else if (editingProduct) {
          setEditingProduct(null);
        } else if (showAddProductModal) {
          setShowAddProductModal(false);
        } else if (fulfillmentModalOrder) {
          setFulfillmentModalOrder(null);
        } else if (showAddCouponModal) {
          setShowAddCouponModal(false);
        } else if (editingVideo) {
          setEditingVideo(null);
        } else if (showAddVideoModal) {
          setShowAddVideoModal(false);
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchEl = document.querySelector<HTMLInputElement>('main input[type="text"]');
        searchEl?.focus();
      } else if (!isTyping && e.key === '/') {
        const searchEl = document.querySelector<HTMLInputElement>('main input[type="text"]');
        if (searchEl) {
          e.preventDefault();
          searchEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedOrderDetail,
    editingProduct,
    showAddProductModal,
    fulfillmentModalOrder,
    showAddCouponModal,
    editingVideo,
    showAddVideoModal,
  ]);

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/admin/auth');
        const data = await res.json();
        setIsAuthenticated(data.authenticated === true);
      } catch {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Fetch data when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    fetchAllData();
  }, [isAuthenticated, activeTab]);

  // Debounced order search & status filter when on Orders tab
  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'orders') return;
    const fetchFilteredOrders = async () => {
      try {
        const res = await fetch(
          `/api/admin/orders?status=${encodeURIComponent(orderStatusFilter)}&search=${encodeURIComponent(debouncedOrderSearch)}`
        );
        const data = await res.json();
        if (data.success) setOrders(data.orders || []);
      } catch (err) {
        console.error('Failed to filter orders:', err);
      }
    };
    fetchFilteredOrders();
  }, [isAuthenticated, activeTab, orderStatusFilter, debouncedOrderSearch]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await fetch('/api/admin/stats');
        const data = await res.json();
        if (data.success) {
          setStats(data.stats);
          setTopSellingProducts(data.topSellingProducts || []);
          setLowStockProducts(data.lowStockProducts || []);
          setOrders(data.recentOrders || []);
        }
      } else if (activeTab === 'products') {
        const res = await fetch('/api/admin/products');
        const data = await res.json();
        if (data.success) setProducts(data.products || []);
      } else if (activeTab === 'orders') {
        const res = await fetch(`/api/admin/orders?status=${orderStatusFilter}&search=${orderSearch}`);
        const data = await res.json();
        if (data.success) setOrders(data.orders || []);
      } else if (activeTab === 'coupons') {
        const res = await fetch('/api/admin/coupons');
        const data = await res.json();
        if (data.success) setCoupons(data.coupons || []);
      } else if (activeTab === 'customers') {
        const res = await fetch('/api/admin/customers');
        const data = await res.json();
        if (data.success) setCustomers(data.customers || []);
      } else if (activeTab === 'abandoned') {
        const res = await fetch('/api/admin/abandoned-carts');
        const data = await res.json();
        if (data.success) setAbandonedCarts(data.carts || []);
      } else if (activeTab === 'reviews') {
        const res = await fetch('/api/admin/reviews');
        const data = await res.json();
        if (data.success) setReviewsList(data.reviews || []);
      } else if (activeTab === 'errors') {
        const res = await fetch('/api/admin/errors');
        const data = await res.json();
        if (data.success) setErrorLogs(data.errors || []);
      } else if (activeTab === 'database') {
        const res = await fetch('/api/health');
        const data = await res.json();
        setHealthStatus(data);
      } else if (activeTab === 'cms') {
        const res = await fetch('/api/admin/settings');
        const data = await res.json();
        if (data.success && data.settings) {
          setCmsSettings(data.settings);
        }
      } else if (activeTab === 'videos') {
        const res = await fetch('/api/admin/videos');
        const data = await res.json();
        if (data.success) {
          setVideos(data.videos || []);
        }
      }

      // Always keep CMS settings updated in background
      if (activeTab !== 'cms') {
        fetch('/api/admin/settings')
          .then((r) => r.json())
          .then((d) => {
            if (d.success && d.settings) setCmsSettings(d.settings);
          })
          .catch(() => {});
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    setLoginSuccess('');

    try {
      if (forgotMode === 'request') {
        const res = await fetch('/api/admin/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            step: 'forgot-password-request',
            email: loginEmail,
            turnstileToken: adminTurnstileToken || undefined,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setResetOtpToken(data.otpToken || '');
          setResetHint(
            data.devOtp
              ? `${data.message} (Dev OTP: ${data.devOtp})`
              : data.message || '6-digit reset code sent to your admin email.'
          );
          setForgotMode('reset');
        } else {
          setLoginError(data.message || 'Unable to send reset code.');
        }
      } else if (forgotMode === 'reset') {
        if (resetNewPassword.length < 8) {
          setLoginError('New password must be at least 8 characters long.');
          setIsLoggingIn(false);
          return;
        }
        if (resetNewPassword !== resetConfirmPassword) {
          setLoginError('Passwords do not match.');
          setIsLoggingIn(false);
          return;
        }
        const res = await fetch('/api/admin/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            step: 'forgot-password-reset',
            email: loginEmail,
            otp: resetOtp.trim(),
            otpToken: resetOtpToken,
            newPassword: resetNewPassword,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setForgotMode('none');
          setResetOtp('');
          setResetOtpToken('');
          setResetNewPassword('');
          setResetConfirmPassword('');
          setResetHint('');
          setLoginPassword('');
          setLoginSuccess(data.message || 'Password updated! Please log in with your new password.');
        } else {
          setLoginError(data.message || 'Failed to reset password.');
        }
      }
    } catch {
      setLoginError('Server error processing password reset');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const payload = requires2fa
        ? {
            step: 'verify-2fa',
            email: loginEmail,
            otp: twoFaOtp.trim(),
            otpToken: twoFaToken,
          }
        : {
            email: loginEmail,
            password: loginPassword,
            turnstileToken: adminTurnstileToken || undefined,
          };

      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.requires2fa) {
        setRequires2fa(true);
        setTwoFaToken(data.otpToken || '');
        setTwoFaHint(
          data.devOtp
            ? `${data.message} (Dev OTP: ${data.devOtp})`
            : data.message || '6-digit 2FA code sent to your admin email.'
        );
      } else if (data.success) {
        setRequires2fa(false);
        setTwoFaOtp('');
        setTwoFaToken('');
        setIsAuthenticated(true);
      } else {
        setLoginError(data.message || 'Invalid credentials');
      }
    } catch {
      setLoginError('Server error logging in');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleToggleErrorResolved = async (errItem: any) => {
    const prev = errorLogs;
    const nextResolved = !errItem.resolved;
    setErrorLogs((list) => list.map((e) => (e._id === errItem._id ? { ...e, resolved: nextResolved } : e)));
    showToast(nextResolved ? 'Marked as resolved' : 'Reopened error');
    try {
      const res = await fetch('/api/admin/errors', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: errItem._id, resolved: nextResolved }),
      });
      const data = await res.json();
      if (!data.success) setErrorLogs(prev);
    } catch {
      setErrorLogs(prev);
    }
  };

  const handleDeleteError = async (id: string) => {
    const prev = errorLogs;
    setErrorLogs((list) => list.filter((e) => e._id !== id));
    try {
      const res = await fetch(`/api/admin/errors?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) setErrorLogs(prev);
    } catch {
      setErrorLogs(prev);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setIsAuthenticated(false);
  };

  const downloadCsv = (filename: string, headers: string[], rows: Array<Array<string | number>>) => {
    const escapeCell = (val: string | number) => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleReview = async (review: any) => {
    const prev = reviewsList;
    const nextApproved = !review.isApproved;
    setReviewsList((list) => list.map((r) => (r._id === review._id ? { ...r, isApproved: nextApproved } : r)));
    showToast(nextApproved ? 'Review approved!' : 'Review hidden');
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: review._id, isApproved: nextApproved }),
      });
      const data = await res.json();
      if (!data.success) setReviewsList(prev);
    } catch {
      setReviewsList(prev);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    const prev = reviewsList;
    setReviewsList((list) => list.filter((r) => r._id !== id));
    showToast('Review deleted');
    try {
      const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) setReviewsList(prev);
    } catch {
      setReviewsList(prev);
    }
  };

  // Product Actions (Optimistic UI with automatic rollback on failure)
  const handleSaveProduct = async (product: any) => {
    const previousProducts = products;
    const previousEditing = editingProduct;
    try {
      let imagesToSave = product.images;
      if (typeof product.galleryText === 'string') {
        imagesToSave = product.galleryText
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean)
          .map((url: string, idx: number) => ({
            url,
            label: `Photo ${idx + 1}`,
            caption: product.name,
          }));
      }

      const updatedProduct = { ...product, images: imagesToSave };
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, ...updatedProduct } : p))
      );
      setEditingProduct(null);
      showToast('Product updated!');

      const res = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct),
      });
      const data = await res.json();
      if (!data.success) {
        setProducts(previousProducts);
        setEditingProduct(previousEditing);
        alert(data.message || data.error || 'Failed to update product in MongoDB');
      }
    } catch (err: any) {
      setProducts(previousProducts);
      setEditingProduct(previousEditing);
      alert(`Error updating product: ${err.message || 'Network error'}`);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedImages = newProductData.galleryImagesText
        ? newProductData.galleryImagesText
            .split('\n')
            .map((s: string) => s.trim())
            .filter(Boolean)
            .map((url: string, idx: number) => ({
              url,
              label: `Photo ${idx + 1}`,
              caption: newProductData.name,
            }))
        : [];

      const payload = {
        ...newProductData,
        images: parsedImages.length > 0 ? parsedImages : undefined,
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        showToast('New product created in MongoDB!');
        setShowAddProductModal(false);
        setNewProductData({
          name: '',
          tagline: '',
          category: 'extend',
          basePrice: 499,
          originalPrice: 699,
          badge: 'New Release',
          image: '',
          videoUrl: '',
          galleryImagesText: '',
          description: 'Ayurvedic intimacy formula crafted for natural endurance and pure satisfaction.',
          inStock: true,
        });
        fetchAllData();
      } else {
        alert(data.message || data.error || 'Failed to create product in database');
      }
    } catch (err: any) {
      alert(`Error creating product: ${err.message || 'Network error'}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm(`Are you sure you want to delete product "${id}"?`)) return;
    const previousProducts = products;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product deleted.');
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) {
        setProducts(previousProducts);
        alert(data.message || 'Failed to delete product');
      }
    } catch {
      setProducts(previousProducts);
      alert('Error deleting product');
    }
  };

  // Order Actions (Optimistic UI with rollback)
  const handleUpdateOrderStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fulfillmentModalOrder) return;

    const targetOrderId = fulfillmentModalOrder.orderId;
    const previousOrders = orders;
    const previousModalOrder = fulfillmentModalOrder;

    const isReturnState = ['return_requested', 'returned', 'rto'].includes(newStatus);
    const payload: Record<string, any> = {
      orderId: targetOrderId,
      fulfillmentStatus: newStatus,
      tracking: {
        courierPartner,
        trackingNumber: trackingNumber || `AWB-${Math.floor(100000 + Math.random() * 900000)}`,
      },
    };

    if (isReturnState) {
      payload.returnInfo = {
        reason: returnReasonInput || fulfillmentModalOrder.returnInfo?.reason || 'Customer Return / RTO',
        requestedAt: fulfillmentModalOrder.returnInfo?.requestedAt || new Date().toISOString(),
        refundStatus: refundStatusInput,
        refundAmount: fulfillmentModalOrder.pricing?.totalAmount || 0,
      };
      if (refundStatusInput === 'processed') {
        payload.paymentStatus = 'refunded';
      }
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === targetOrderId
          ? {
              ...o,
              fulfillmentStatus: newStatus,
              tracking: payload.tracking,
              ...(payload.returnInfo ? { returnInfo: payload.returnInfo } : {}),
              ...(payload.paymentStatus ? { paymentStatus: payload.paymentStatus } : {}),
            }
          : o
      )
    );
    setFulfillmentModalOrder(null);
    showToast(`Order ${targetOrderId} updated to ${newStatus}!`);

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) {
        setOrders(previousOrders);
        setFulfillmentModalOrder(previousModalOrder);
        alert(data.message || 'Failed to update order');
      }
    } catch {
      setOrders(previousOrders);
      setFulfillmentModalOrder(previousModalOrder);
      alert('Error updating order');
    }
  };

  // Coupon Actions
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCouponData),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Coupon ${newCouponData.code} saved to MongoDB!`);
        setShowAddCouponModal(false);
        fetchAllData();
      }
    } catch {
      alert('Error saving coupon');
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!confirm(`Delete coupon ${code}?`)) return;
    const previousCoupons = coupons;
    setCoupons((prev) => prev.filter((c) => c.code !== code));
    showToast(`Coupon ${code} removed.`);
    try {
      const res = await fetch(`/api/admin/coupons?code=${code}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) {
        setCoupons(previousCoupons);
        alert(data.message || 'Failed to delete coupon');
      }
    } catch {
      setCoupons(previousCoupons);
      alert('Error deleting coupon');
    }
  };

  // CMS Actions (Optimistic UI with rollback)
  const handleSaveCms = async (key: string, value: any) => {
    const previousSettings = cmsSettings;
    setCmsSettings((prev: any) => ({ ...prev, [key]: value }));
    showToast('Storefront settings updated!');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json();
      if (!data.success) {
        setCmsSettings(previousSettings);
        alert(data.message || 'Failed to update CMS');
      }
    } catch {
      setCmsSettings(previousSettings);
      alert('Error updating CMS');
    }
  };

  // Video Actions (Optimistic UI with rollback)
  const handleSaveVideo = async (video: VideoItem) => {
    const previousVideos = videos;
    const previousEditing = editingVideo;
    setVideos((prev) => prev.map((v) => (v.id === video.id ? video : v)));
    setEditingVideo(null);
    showToast('Video reel updated!');
    try {
      const res = await fetch('/api/admin/videos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(video),
      });
      const data = await res.json();
      if (!data.success) {
        setVideos(previousVideos);
        setEditingVideo(previousEditing);
        alert(data.message || 'Failed to update video reel');
      }
    } catch {
      setVideos(previousVideos);
      setEditingVideo(previousEditing);
      alert('Error updating video reel');
    }
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVideoData),
      });
      const data = await res.json();
      if (data.success) {
        showToast('New video reel added to MongoDB!');
        setShowAddVideoModal(false);
        fetchAllData();
      }
    } catch {
      alert('Error creating video reel');
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm('Are you sure you want to delete this video reel from MongoDB?')) return;
    const previousVideos = videos;
    setVideos((prev) => prev.filter((v) => v.id !== id));
    showToast('Video reel deleted');
    try {
      const res = await fetch(`/api/admin/videos?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) {
        setVideos(previousVideos);
        alert(data.message || 'Failed to delete video reel');
      }
    } catch {
      setVideos(previousVideos);
      alert('Error deleting video reel');
    }
  };

  const handleToggleVideoPublished = async (video: VideoItem) => {
    const previousVideos = videos;
    const updated = { ...video, isPublished: !video.isPublished };
    setVideos((prev) => prev.map((v) => (v.id === video.id ? updated : v)));
    showToast(`Video reel ${updated.isPublished ? 'published' : 'hidden'}!`);
    try {
      const res = await fetch('/api/admin/videos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (!data.success) {
        setVideos(previousVideos);
        alert(data.message || 'Failed to update video reel status');
      }
    } catch {
      setVideos(previousVideos);
      alert('Error updating video reel status');
    }
  };

  // Re-seed DB
  const handleReseedDb = async () => {
    if (!confirm('This will synchronize and reset all catalog and coupon records with the default database template. Proceed?')) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/seed', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast('Database successfully seeded with default data!');
        fetchAllData();
      }
    } catch {
      alert('Error seeding database');
    } finally {
      setLoading(false);
    }
  };

  // 1. Loading check
  if (isAuthenticated === null) {
    return <AdminPageSkeleton />;
  }

  // 2. Unauthenticated Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-[#E6E2DA] overflow-hidden">
          
          {/* Top Logo */}
          <div className="text-center mb-6">
            <div className="inline-block bg-[#111111] p-3 rounded-2xl shadow-sm mb-3">
              <Image src="/logo.svg" alt="Raftaar Admin" width={110} height={45} className="object-contain" priority />
            </div>
            <h1 className="text-2xl font-bold text-[#111111] tracking-tight">Raftaar Command Center</h1>
            <p className="text-xs text-[#5C5954] font-medium mt-1">Authorized Operations &amp; Database Desk</p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-[#C81E25]/10 border border-[#C81E25]/25 text-[#C81E25] text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {loginSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              {loginSuccess}
            </div>
          )}

          {forgotMode !== 'none' ? (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              {forgotMode === 'request' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">Admin Email</label>
                    <input
                      type="email"
                      required
                      placeholder="Enter your admin email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E6E2DA] text-xs text-[#111111] font-semibold focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <TurnstileCaptcha
                    onVerify={(token) => setAdminTurnstileToken(token)}
                    onExpire={() => setAdminTurnstileToken('')}
                  />
                </>
              ) : (
                <>
                  {resetHint && (
                    <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
                      {resetHint}
                    </p>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">6-Digit Reset OTP</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      placeholder="Enter 6-digit code"
                      value={resetOtp}
                      onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E6E2DA] text-base text-center tracking-[0.4em] text-[#111111] font-mono font-bold focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">New Password (min 8 chars)</label>
                    <div className="relative">
                      <input
                        type={showResetPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={resetNewPassword}
                        onChange={(e) => setResetNewPassword(e.target.value)}
                        className="w-full px-4 py-2.5 pr-10 rounded-xl border border-[#E6E2DA] text-xs text-[#111111] font-mono focus:outline-none focus:border-[#111111]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPassword((prev) => !prev)}
                        aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5954] hover:text-[#111111] cursor-pointer"
                      >
                        {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showResetConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={resetConfirmPassword}
                        onChange={(e) => setResetConfirmPassword(e.target.value)}
                        className="w-full px-4 py-2.5 pr-10 rounded-xl border border-[#E6E2DA] text-xs text-[#111111] font-mono focus:outline-none focus:border-[#111111]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetConfirmPassword((prev) => !prev)}
                        aria-label={showResetConfirmPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5954] hover:text-[#111111] cursor-pointer"
                      >
                        {showResetConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <ProcessButton
                type="submit"
                loading={isLoggingIn}
                loadingLabel="PROCESSING..."
                className="w-full py-3 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold tracking-wider uppercase cursor-pointer disabled:opacity-60"
              >
                {forgotMode === 'request' ? 'SEND RESET CODE' : 'UPDATE ADMIN PASSWORD'}
              </ProcessButton>

              <button
                type="button"
                onClick={() => {
                  setForgotMode('none');
                  setLoginError('');
                  setResetHint('');
                }}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-[#111111] underline cursor-pointer"
              >
                &larr; Back to login
              </button>
            </form>
          ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {!requires2fa ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E6E2DA] text-xs text-[#111111] font-semibold focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#111111]">Secret Access Key / Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode('request');
                        setLoginError('');
                        setLoginSuccess('');
                      }}
                      className="text-[11px] font-semibold text-[#C81E25] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full px-4 py-2.5 pr-10 rounded-xl border border-[#E6E2DA] text-xs text-[#111111] font-mono focus:outline-none focus:border-[#111111]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5954] hover:text-[#111111] cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <TurnstileCaptcha
                  onVerify={(token) => setAdminTurnstileToken(token)}
                  onExpire={() => setAdminTurnstileToken('')}
                />
              </>
            ) : (
              <div className="space-y-3">
                {twoFaHint && (
                  <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
                    {twoFaHint}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    6-Digit 2FA Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    placeholder="Enter 6-digit code"
                    value={twoFaOtp}
                    onChange={(e) => setTwoFaOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] text-base text-center tracking-[0.4em] text-[#111111] font-mono font-bold focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRequires2fa(false);
                    setTwoFaOtp('');
                    setTwoFaToken('');
                    setLoginError('');
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#111111] underline cursor-pointer"
                >
                  &larr; Back to password
                </button>
              </div>
            )}

            <ProcessButton
              type="submit"
              loading={isLoggingIn}
              loadingLabel="AUTHENTICATING..."
              className="w-full py-3 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold tracking-wider uppercase cursor-pointer disabled:opacity-60"
            >
              {requires2fa ? 'VERIFY 2FA & ENTER' : 'ENTER ADMIN PORTAL'}
            </ProcessButton>
          </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" /> 256-Bit SSL Encrypted
            </span>
            <Link href="/" className="hover:text-[#EB1B23] underline">
              Return to Store &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Admin Dashboard Layout
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-100 flex flex-col lg:flex-row text-slate-800">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-60 bg-[#0A0A0A] text-white px-5 py-3 rounded-2xl shadow-2xl border border-[#EB1B23]/40 text-xs font-bold flex items-center gap-2.5 animate-in fade-in slide-in-from-top-3">
          <Sparkles className="w-4 h-4 text-[#EB1B23]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* LEFT SIDEBAR (Top bar on mobile/tablet, Left sidebar on desktop) */}
      <aside className="w-full lg:w-64 bg-[#0A0A0A] text-slate-200 flex flex-col justify-between shrink-0 shadow-2xl border-b lg:border-b-0 lg:border-r border-white/10">
        <div>
          {/* Logo & Status Badge */}
          <div className="p-5 border-b border-white/10">
            <Link href="/" target="_blank" className="flex items-center gap-2">
              <div className="bg-white rounded-xl p-1.5 w-32 shadow-xs">
                <Image src="/logo.svg" alt="Raftaar" width={110} height={40} className="object-contain" priority />
              </div>
            </Link>
            <div className="mt-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EB1B23]/20 text-[#EB1B23] text-[10px] font-black uppercase tracking-wider border border-[#EB1B23]/30">
                <Zap className="w-2.5 h-2.5 fill-[#EB1B23] text-[#EB1B23]" />
                <span>ADMIN v2.0</span>
              </span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>DB Live</span>
              </span>
            </div>
          </div>

          {/* Nav Items with Collapsible Submenus */}
          <nav
            aria-label="Admin Navigation"
            onKeyDown={(e) => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              const buttons = Array.from(
                e.currentTarget.querySelectorAll<HTMLButtonElement>('button')
              );
              const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
              if (idx === -1) return;
              e.preventDefault();
              const nextIdx =
                e.key === 'ArrowDown'
                  ? (idx + 1) % buttons.length
                  : (idx - 1 + buttons.length) % buttons.length;
              buttons[nextIdx]?.focus();
            }}
            className="p-2.5 sm:p-3 space-y-2 overflow-y-auto"
          >
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'overview' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </button>

            {/* SUBMENU 1: SALES & CUSTOMERS */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => toggleMenuGroup('sales')}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-white cursor-pointer"
              >
                <span>Sales &amp; Customers</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenuGroups.sales ? 'rotate-180' : ''}`} />
              </button>
              {openMenuGroups.sales && (
                <div className="mt-1 space-y-1 pl-2 border-l border-white/10 ml-2">
                  <button
                    onClick={() => setActiveTab('orders')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'orders' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Orders &amp; Dispatch</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('returns')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'returns' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Returns &amp; RTO</span>
                    </span>
                    {orders.filter((o) => ['return_requested', 'returned', 'rto'].includes(o.fulfillmentStatus)).length > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-[#111111] text-[10px] font-black">
                        {orders.filter((o) => ['return_requested', 'returned', 'rto'].includes(o.fulfillmentStatus)).length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab('abandoned')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'abandoned' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Abandoned Carts</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('customers')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'customers' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Customers &amp; Views</span>
                  </button>
                </div>
              )}
            </div>

            {/* SUBMENU 2: CATALOG & OFFERS */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => toggleMenuGroup('catalog')}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-white cursor-pointer"
              >
                <span>Catalog &amp; Offers</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenuGroups.catalog ? 'rotate-180' : ''}`} />
              </button>
              {openMenuGroups.catalog && (
                <div className="mt-1 space-y-1 pl-2 border-l border-white/10 ml-2">
                  <button
                    onClick={() => setActiveTab('products')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'products' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Product Catalog</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('coupons')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'coupons' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Coupons &amp; Offers</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('reviews')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'reviews' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Product Reviews</span>
                  </button>
                </div>
              )}
            </div>

            {/* SUBMENU 3: CONTENT & MEDIA */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => toggleMenuGroup('content')}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-white cursor-pointer"
              >
                <span>Content &amp; Media</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenuGroups.content ? 'rotate-180' : ''}`} />
              </button>
              {openMenuGroups.content && (
                <div className="mt-1 space-y-1 pl-2 border-l border-white/10 ml-2">
                  <button
                    onClick={() => setActiveTab('cms')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'cms' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Storefront CMS</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('videos')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'videos' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Video Reels</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('media')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'media' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <UploadCloud className="w-3.5 h-3.5 text-[#EB1B23]" />
                      <span>Cloudinary Media</span>
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[#EB1B23]/20 text-[#EB1B23] border border-[#EB1B23]/30 font-mono">
                      CDN
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* SUBMENU 4: SYSTEM */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => toggleMenuGroup('system')}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-white cursor-pointer"
              >
                <span>System</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenuGroups.system ? 'rotate-180' : ''}`} />
              </button>
              {openMenuGroups.system && (
                <div className="mt-1 space-y-1 pl-2 border-l border-white/10 ml-2">
                  <button
                    onClick={() => setActiveTab('flags')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'flags' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Feature Flags</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('errors')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'errors' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Error Logs</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('database')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'database' ? 'bg-gradient-to-r from-[#EB1B23] to-[#EB1B23] text-white shadow-md' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Database &amp; Health</span>
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 transition-colors"
          >
            <span>Live Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-xs font-bold text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div>
            <h2 className="text-xl font-black text-[#0A0A0A] capitalize">{activeTab} Desk</h2>
            <p className="text-xs text-slate-500 font-medium">MongoDB Dynamic E-Commerce Operations</p>
          </div>

          <div className="flex items-center gap-3">
            <Tooltip label="Refresh Live Data" position="bottom">
              <button
                onClick={fetchAllData}
                disabled={loading}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-all cursor-pointer shadow-2xs"
                aria-label="Refresh Live Data"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#EB1B23]' : ''}`} />
              </button>
            </Tooltip>

            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                RA
              </div>
              <div className="hidden sm:block text-left text-xs">
                <p className="font-bold text-[#111111] leading-none">Raftaar Admin</p>
                <p className="text-[10px] text-[#5C5954]">raftaar.support@gmail.com</p>
              </div>
            </div>
          </div>
        </header>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="p-6 space-y-6">
            
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sales</p>
                  <h3 className="text-2xl font-black text-[#050505] mt-1">₹{(stats?.totalRevenue || 1708).toLocaleString('en-IN')}</h3>
                  <p className="text-[10px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Live Gross Volume
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
                  ₹
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Orders</p>
                  <h3 className="text-2xl font-black text-[#050505] mt-1">{stats?.totalOrders || 2}</h3>
                  <p className="text-[10px] text-slate-400 mt-1">100% Discreet Packaging</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Awaiting Dispatch</p>
                  <h3 className="text-2xl font-black text-amber-600 mt-1">{stats?.pendingFulfillments || 1}</h3>
                  <button onClick={() => setActiveTab('orders')} className="text-[10px] text-amber-700 font-bold hover:underline mt-1">
                    View &amp; Print Slips &rarr;
                  </button>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Catalog</p>
                  <h3 className="text-2xl font-black text-rose-600 mt-1">{stats?.productsCount || 3}</h3>
                  <button onClick={() => setActiveTab('products')} className="text-[10px] text-rose-700 font-bold hover:underline mt-1">
                    Manage Products &rarr;
                  </button>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Today / 7-Day / COD vs Prepaid / Customers Analytics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Today&apos;s Revenue</p>
                <p className="text-xl font-black text-[#050505] mt-1">
                  ₹{(stats?.todayRevenue || 0).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{stats?.todayOrders || 0} orders today</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Last 7 Days</p>
                <p className="text-xl font-black text-emerald-700 mt-1">
                  ₹{(stats?.weekRevenue || 0).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{stats?.weekOrders || 0} orders this week</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">COD vs Prepaid</p>
                <p className="text-sm font-black text-[#050505] mt-1">
                  COD: {stats?.codCount || 0} &bull; Prepaid: {stats?.prepaidCount || 0}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  ₹{(stats?.codRevenue || 0).toLocaleString('en-IN')} / ₹{(stats?.prepaidRevenue || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Registered Customers</p>
                <p className="text-xl font-black text-[#050505] mt-1">{stats?.customersCount || 0}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('customers')}
                  className="text-[10px] text-[#EB1B23] font-bold hover:underline mt-0.5 cursor-pointer"
                >
                  View Customer Activity &rarr;
                </button>
              </div>
            </div>

            {/* Top Selling & Low Stock Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-black text-[#050505]">Top Selling Formulations</h3>
                {topSellingProducts.length === 0 ? (
                  <p className="text-xs text-slate-400">No sales data yet.</p>
                ) : (
                  <div className="space-y-2">
                    {topSellingProducts.map((item: any, idx: number) => (
                      <div key={item.productId} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="font-bold text-slate-800 truncate">
                          #{idx + 1} {item.productName}
                        </span>
                        <span className="shrink-0 font-mono text-slate-600">
                          {item.unitsSold} sold &bull; <strong>₹{(item.revenue || 0).toLocaleString('en-IN')}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-black text-[#050505]">Low Stock Alerts (&le; 15 units)</h3>
                {lowStockProducts.length === 0 ? (
                  <p className="text-xs text-emerald-700 font-semibold">All products are well stocked.</p>
                ) : (
                  <div className="space-y-2">
                    {lowStockProducts.map((p: any) => (
                      <div key={p.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                        <span className="font-bold text-rose-900 truncate">{p.name}</span>
                        <span className="shrink-0 font-mono font-bold text-rose-700">
                          {!p.inStock ? 'Out of Stock' : `${p.stockCount ?? 0} left`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Live Regional Dispatch Velocity & Discretion Compliance */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <h3 className="text-sm font-black text-[#050505]">Regional Dispatch Velocity Radar</h3>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200">
                    BlueDart Air &bull; Delhivery Prime
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Mumbai MMR</span>
                    <p className="text-lg font-black text-[#050505] mt-0.5">42%</p>
                    <span className="text-[9px] text-emerald-600 font-bold">Same-Day Dispatch</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Delhi-NCR</span>
                    <p className="text-lg font-black text-[#050505] mt-0.5">28%</p>
                    <span className="text-[9px] text-blue-600 font-bold">24-48h Transit</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Bangalore</span>
                    <p className="text-lg font-black text-[#050505] mt-0.5">18%</p>
                    <span className="text-[9px] text-indigo-600 font-bold">Express Transit</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Tier 2 / Rest</span>
                    <p className="text-lg font-black text-[#050505] mt-0.5">12%</p>
                    <span className="text-[9px] text-slate-500 font-bold">OTP-Delivery</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h4 className="text-xs font-black text-[#050505] uppercase tracking-wider">Packaging Compliance</h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    100% Strict
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Unmarked Brown Box:</span>
                    <span className="font-bold text-emerald-700">✓ Verified</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Airway Bill Descriptor:</span>
                    <span className="font-mono text-[11px] font-bold text-slate-800">PT Logistics</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Tamper Tape Security:</span>
                    <span className="font-bold text-emerald-700">✓ Activated</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-[#050505]">Recent Customer Orders</h3>
                  <p className="text-xs text-slate-500">Live order queue from MongoDB</p>
                </div>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#050505] transition-colors cursor-pointer"
                >
                  View All Orders &rarr;
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Products</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.orderId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-black text-[#050505]">{order.orderId}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#050505]">{order.customer.name}</p>
                          <p className="text-[10px] text-slate-500">{order.customer.city}, {order.customer.state}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {order.items?.map((i) => `${i.productName} (${i.quantity})`).join(', ')}
                        </td>
                        <td className="py-3 px-4 font-black text-[#050505]">
                          ₹{(order.pricing?.totalAmount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {order.paymentMethod} &bull; {order.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            order.fulfillmentStatus === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.fulfillmentStatus === 'dispatched'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {order.fulfillmentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setFulfillmentModalOrder(order);
                              setNewStatus(order.fulfillmentStatus);
                              setCourierPartner(order.tracking?.courierPartner || 'BlueDart Air');
                              setTrackingNumber(order.tracking?.trackingNumber || '');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#050505] text-white hover:bg-blue-900 text-[11px] font-bold cursor-pointer"
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Most Viewed Formulations Analytics */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111]">Most Viewed Formulations</h3>
                  <p className="text-xs text-slate-500">Top products ranked by live customer views</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#111111] cursor-pointer"
                >
                  Manage Products &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[...products]
                  .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
                  .slice(0, 5)
                  .map((p: any, i: number) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-[#C81E25]">#{i + 1}</span>
                        <span className="inline-flex items-center gap-1 text-[#111111] bg-white px-2 py-0.5 rounded-full border border-[#E6E2DA]">
                          <Eye className="w-3 h-3" />
                          {(p.viewCount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#111111] line-clamp-1">{p.name}</p>
                      <p className="text-[11px] text-[#5C5954]">₹{p.basePrice.toLocaleString('en-IN')}</p>
                    </div>
                  ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PRODUCT CATALOG */}
        {activeTab === 'products' && (
          <div className="p-6 space-y-6">
            
            {/* Header with Search and Add Product Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <ExpandingSearchBar
                value={productSearch}
                onChange={setProductSearch}
                placeholder="Search products by name or category..."
                ariaLabel="Search products"
                variant="light"
                align="left"
                expandedWidthClass="w-full sm:w-80"
              />

              <button
                onClick={() => setShowAddProductModal(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#111111] via-[#1A1A1A] to-[#dc2626] text-white text-xs font-black tracking-wider uppercase flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Badges</th>
                      <th className="py-3 px-4">Base Price</th>
                      <th className="py-3 px-4">Views</th>
                      <th className="py-3 px-4">Rating</th>
                      <th className="py-3 px-4">In Stock</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {(() => {
                      const filteredAdminProducts = products.filter((p) =>
                        p.name.toLowerCase().includes(debouncedProductSearch.toLowerCase())
                      );
                      if (filteredAdminProducts.length === 0) {
                        return (
                          <tr>
                            <td colSpan={8} className="py-12 px-4 text-center">
                              <p className="text-sm font-bold text-slate-800">
                                {debouncedProductSearch.trim()
                                  ? `No products matching "${debouncedProductSearch.trim()}"`
                                  : 'No products found'}
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                {debouncedProductSearch.trim()
                                  ? 'Try a different keyword or clear the search.'
                                  : 'Add a new product to get started.'}
                              </p>
                              {debouncedProductSearch.trim() && (
                                <button
                                  type="button"
                                  onClick={() => setProductSearch('')}
                                  className="mt-3 px-4 py-1.5 rounded-full bg-[#050505] text-white text-xs font-bold cursor-pointer hover:bg-[#EB1B23] transition-colors"
                                >
                                  Clear Search
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      }
                      return filteredAdminProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-4 flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden relative shrink-0">
                              <Image src={product.image} alt={product.name} fill className="object-cover" />
                            </div>
                            <div>
                              <p className="font-bold text-[#050505]">{product.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{product.id}</p>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                              {product.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1">
                              {(product as any).isBestseller && (
                                <span className="px-2 py-0.5 rounded-full bg-[#111111] text-white text-[9px] font-bold uppercase">
                                  Bestseller
                                </span>
                              )}
                              {(product as any).isNewArrival && (
                                <span className="px-2 py-0.5 rounded-full bg-[#1F5E43] text-white text-[9px] font-bold uppercase">
                                  New Arrival
                                </span>
                              )}
                              {(product as any).coverVideo && (
                                <span className="px-2 py-0.5 rounded-full bg-[#C81E25]/10 text-[#C81E25] text-[9px] font-bold uppercase">
                                  Video Cover
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-black text-[#050505]">
                            ₹{product.basePrice.toLocaleString('en-IN')}
                            {product.originalPrice && (
                              <span className="text-slate-400 line-through text-[10px] ml-1.5 font-normal">
                                ₹{product.originalPrice}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-bold text-[#111111]">
                            {((product as any).viewCount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4 text-amber-500 font-bold">
                            ★ {product.rating} <span className="text-slate-400 text-[10px]">({product.reviewsCount})</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => handleSaveProduct({ ...product, inStock: !product.inStock })}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                                product.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {product.inStock ? 'In Stock' : 'Out of Stock'}
                            </button>
                            <p className={`text-[10px] font-mono mt-1 ${
                              typeof (product as any).stockCount === 'number' && (product as any).stockCount <= 15
                                ? 'text-rose-600 font-bold'
                                : 'text-slate-500'
                            }`}>
                              Qty: {(product as any).stockCount ?? 100}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <Tooltip label="Edit Product" position="top">
                              <button
                                onClick={() => setEditingProduct(product)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#050505] cursor-pointer"
                                aria-label="Edit Product"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                            </Tooltip>
                            <Tooltip label="Delete Product" position="top">
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                                aria-label="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </Tooltip>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Most Viewed Formulations Analytics */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111]">Most Viewed Formulations</h3>
                  <p className="text-xs text-slate-500">Top products ranked by live customer views</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#111111] cursor-pointer"
                >
                  Manage Products &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[...products]
                  .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
                  .slice(0, 5)
                  .map((p: any, i: number) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-[#C81E25]">#{i + 1}</span>
                        <span className="inline-flex items-center gap-1 text-[#111111] bg-white px-2 py-0.5 rounded-full border border-[#E6E2DA]">
                          <Eye className="w-3 h-3" />
                          {(p.viewCount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#111111] line-clamp-1">{p.name}</p>
                      <p className="text-[11px] text-[#5C5954]">₹{p.basePrice.toLocaleString('en-IN')}</p>
                    </div>
                  ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: ORDERS & DISPATCH */}
        {activeTab === 'orders' && (
          <div className="p-6 space-y-6">
            
            {/* Filters Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="overflow-visible sm:overflow-x-auto pb-1 scrollbar-none">
                <GlidingTabs
                  items={['all', 'pending', 'confirmed', 'dispatched', 'in_transit', 'delivered', 'return_requested', 'returned', 'rto'].map((st) => ({
                    id: st,
                    label: st.replace('_', ' '),
                  }))}
                  activeId={orderStatusFilter}
                  onChange={(st) => {
                    setOrderStatusFilter(st);
                    fetchAllData();
                  }}
                  className="inline-flex gap-1.5 bg-slate-100/90 border border-slate-200 p-1.5 rounded-full shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)]"
                  buttonClassName="px-4 py-2 text-xs font-bold capitalize rounded-full"
                  inactiveTextClassName="text-slate-600 hover:text-[#050505] hover:bg-black/[0.04]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
                <ExpandingSearchBar
                  value={orderSearch}
                  onChange={setOrderSearch}
                  onSubmit={() => fetchAllData()}
                  placeholder="Search by order ID, name, phone..."
                  ariaLabel="Search orders"
                  variant="light"
                  expandedWidthClass="w-full sm:w-72"
                />
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      `raftaar-orders-${new Date().toISOString().slice(0, 10)}.csv`,
                      ['Order ID', 'Date', 'Customer Name', 'Phone', 'Email', 'City', 'Pincode', 'Items', 'Total (INR)', 'Payment Method', 'Payment Status', 'Fulfillment Status'],
                      orders.map((o) => [
                        o.orderId,
                        new Date(o.createdAt).toISOString(),
                        o.customer.name,
                        o.customer.phone,
                        o.customer.email || '',
                        o.customer.city,
                        o.customer.pincode,
                        (o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join(' | '),
                        o.pricing?.totalAmount || 0,
                        o.paymentMethod,
                        o.paymentStatus,
                        o.fulfillmentStatus,
                      ])
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#050505] hover:bg-[#EB1B23] text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
                >
                  Export CSV
                </button>
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Order Details</th>
                      <th className="py-3 px-4">Discreet Shipping Destination</th>
                      <th className="py-3 px-4">Items Ordered</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Dispatch Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 px-4 text-center">
                          <p className="text-sm font-bold text-slate-800">No matching orders found</p>
                          <p className="text-xs text-slate-500 mt-1">
                            Try resetting the status filter or clearing the search query.
                          </p>
                          {(orderStatusFilter !== 'all' || orderSearch.trim()) && (
                            <button
                              type="button"
                              onClick={() => {
                                setOrderStatusFilter('all');
                                setOrderSearch('');
                              }}
                              className="mt-3 px-4 py-1.5 rounded-full bg-[#050505] text-white text-xs font-bold cursor-pointer hover:bg-[#EB1B23] transition-colors"
                            >
                              Reset Order Filters
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => setSelectedOrderDetail(order)}
                            className="font-mono font-black text-[#050505] hover:text-[#EB1B23] underline decoration-slate-300 underline-offset-2 cursor-pointer"
                          >
                            {order.orderId}
                          </button>
                          <p className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-bold text-[#050505]">{order.customer.name}</p>
                          <p className="text-[11px] text-slate-600">{order.customer.phone}</p>
                          {order.customer.email && (
                            <p className="text-[10px] text-slate-500 truncate">{order.customer.email}</p>
                          )}
                          <p className="text-[10px] text-slate-400 truncate">{order.customer.address}, {order.customer.city} - {order.customer.pincode}</p>
                          {(order as any).notes && (
                            <p className="text-[10px] text-amber-700 mt-0.5 truncate">Note: {(order as any).notes}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {order.items?.map((item, i) => (
                            <div key={i} className="text-[11px]">
                              <strong>{item.quantity}x</strong> {item.productName} ({item.packLabel})
                            </div>
                          ))}
                        </td>
                        <td className="py-3.5 px-4 font-black text-[#050505]">
                          ₹{(order.pricing?.totalAmount || 0).toLocaleString('en-IN')}
                          {(order.pricing as any)?.shippingFee > 0 && (
                            <p className="text-[10px] font-medium text-slate-500">
                              incl. ₹{(order.pricing as any).shippingFee} COD fee
                            </p>
                          )}
                          {(order.pricing as any)?.discount > 0 && (
                            <p className="text-[10px] font-medium text-emerald-700">
                              -₹{(order.pricing as any).discount} discount
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {order.paymentMethod} &bull; {order.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            order.fulfillmentStatus === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.fulfillmentStatus === 'dispatched'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {order.fulfillmentStatus.replace('_', ' ')}
                          </span>
                          {order.tracking?.trackingNumber && (
                            <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                              {order.tracking.courierPartner}: {order.tracking.trackingNumber}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              setFulfillmentModalOrder(order);
                              setNewStatus(order.fulfillmentStatus);
                              setCourierPartner(order.tracking?.courierPartner || 'BlueDart Air');
                              setTrackingNumber(order.tracking?.trackingNumber || '');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#050505] text-white hover:bg-blue-900 text-xs font-bold transition-all cursor-pointer shadow-xs"
                          >
                            Dispatch Desk
                          </button>
                        </td>
                      </tr>
                    ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Most Viewed Formulations Analytics */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111]">Most Viewed Formulations</h3>
                  <p className="text-xs text-slate-500">Top products ranked by live customer views</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#111111] cursor-pointer"
                >
                  Manage Products &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[...products]
                  .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
                  .slice(0, 5)
                  .map((p: any, i: number) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-[#C81E25]">#{i + 1}</span>
                        <span className="inline-flex items-center gap-1 text-[#111111] bg-white px-2 py-0.5 rounded-full border border-[#E6E2DA]">
                          <Eye className="w-3 h-3" />
                          {(p.viewCount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#111111] line-clamp-1">{p.name}</p>
                      <p className="text-[11px] text-[#5C5954]">₹{p.basePrice.toLocaleString('en-IN')}</p>
                    </div>
                  ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3B: RETURNS & RTO DESK */}
        {activeTab === 'returns' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">Returns &amp; RTO Management</h3>
                <p className="text-xs text-[#5C5954]">
                  Track customer return requests, RTO parcels, and refund status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="px-4 py-2 rounded-xl bg-white border border-[#E6E2DA] text-xs font-bold text-[#111111] hover:border-[#111111] cursor-pointer w-fit"
              >
                &larr; All Orders
              </button>
            </div>

            {(() => {
              const returnOrders = orders.filter((o) =>
                ['return_requested', 'returned', 'rto'].includes(o.fulfillmentStatus)
              );

              if (returnOrders.length === 0) {
                return (
                  <div className="bg-white rounded-2xl border border-[#E6E2DA] p-12 text-center space-y-2">
                    <RotateCcw className="w-8 h-8 text-[#8E8980] mx-auto" />
                    <p className="text-sm font-bold text-[#111111]">No Return or RTO Orders Yet</p>
                    <p className="text-xs text-[#5C5954] max-w-md mx-auto">
                      Orders marked as Return Requested, Returned, or RTO from Dispatch Desk will appear here automatically.
                    </p>
                  </div>
                );
              }

              return (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="py-3 px-4">Order ID</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Reason</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Return Status</th>
                          <th className="py-3 px-4">Refund</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {returnOrders.map((order) => (
                          <tr key={order.orderId} className="hover:bg-slate-50/60">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#111111]">
                              {order.orderId}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#111111]">{order.customer.name}</p>
                              <p className="text-[10px] text-[#5C5954]">{order.customer.phone}</p>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#5C5954] max-w-[200px] truncate">
                              {order.returnInfo?.reason || 'RTO / Undelivered'}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#111111]">
                              ₹{(order.pricing?.totalAmount || 0).toLocaleString('en-IN')}
                              <span className="block text-[10px] font-normal text-[#5C5954]">
                                {order.paymentMethod}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                                {order.fulfillmentStatus.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  order.returnInfo?.refundStatus === 'processed'
                                    ? 'bg-[#1F5E43]/15 text-[#1F5E43]'
                                    : order.returnInfo?.refundStatus === 'rejected'
                                    ? 'bg-[#C81E25]/15 text-[#C81E25]'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {order.returnInfo?.refundStatus || 'pending'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right space-x-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setFulfillmentModalOrder(order);
                                  setNewStatus(order.fulfillmentStatus);
                                  setCourierPartner(order.tracking?.courierPartner || 'BlueDart Air');
                                  setTrackingNumber(order.tracking?.trackingNumber || '');
                                  setReturnReasonInput(order.returnInfo?.reason || '');
                                  setRefundStatusInput(order.returnInfo?.refundStatus || 'pending');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#111111] hover:bg-[#C81E25] text-white text-[11px] font-bold cursor-pointer transition-colors"
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 4: COUPONS */}
        {activeTab === 'coupons' && (
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-[#050505]">Active Promo Codes &amp; Flash Drops</h3>
                <p className="text-xs text-slate-500">Live coupons validated on checkout</p>
              </div>

              <button
                onClick={() => setShowAddCouponModal(true)}
                className="px-4 py-2 rounded-xl bg-[#050505] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Promo Code</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {coupons.map((coupon) => (
                <div key={coupon.code} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-base font-black text-rose-600 bg-rose-50 px-3 py-1 rounded-xl border border-rose-200">
                        {coupon.code}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${coupon.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                        {coupon.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>

                    <p className="text-sm font-black text-[#050505]">
                      {coupon.discountValue}% Instant Discount
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Min order spend: ₹{coupon.minSpend}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Redeemed {coupon.timesUsed} times
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
                    <button
                      onClick={() => handleDeleteCoupon(coupon.code)}
                      className="text-xs font-bold text-rose-600 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: STOREFRONT CMS */}
        {activeTab === 'cms' && (
          <div className="p-6 space-y-6 max-w-5xl">
            
            {/* CMS Header & Demo Data Synchronizer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              {/* CMS Sub-Navigation Pills */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'menus', label: '🧭 Navigation Menus' },
                  { id: 'marquee', label: '📌 Top Marquee Bar' },
                  { id: 'reviews', label: '🌟 Customer Reviews' },
                  { id: 'faqs', label: '❓ FAQ Manager' },
                  { id: 'timeline', label: '⏱️ Clinical Timeline' },
                  { id: 'standards', label: '🌿 Science Grid' },
                  { id: 'footer', label: '📞 Footer & Contacts' },
                  { id: 'banner', label: '📢 Hero & Promo Banner' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setCmsSubTab(tab.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      cmsSubTab === tab.id
                        ? 'bg-[#050505] text-white shadow-sm'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Quick Demo Data Seed Button */}
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/admin/seed', { method: 'POST' });
                    const data = await res.json();
                    if (data.success) {
                      showToast('Demo data seeded & synchronized live with User Panel!');
                      fetchAllData();
                    } else {
                      alert('Failed to seed demo data');
                    }
                  } catch {
                    alert('Error seeding demo data');
                  }
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-[#050505] text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 transition-all shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Synchronize Demo Data to Store</span>
              </button>
            </div>

            {/* 0. NAVIGATION MENUS CMS */}
            {cmsSubTab === 'menus' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Navbar Navigation Menus</h4>
                    <p className="text-xs text-slate-500">
                      Add, rename, reorder, hide, or point menu links to page sections (#id) or routes (/blog)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const current = Array.isArray(cmsSettings.nav_menus) && cmsSettings.nav_menus.length > 0
                          ? [...cmsSettings.nav_menus]
                          : [...DEFAULT_NAV_MENUS];
                        current.push({
                          id: `nav-${Date.now()}`,
                          label: 'New Link',
                          target: '#flagship-section',
                          isVisible: true,
                        });
                        setCmsSettings({ ...cmsSettings, nav_menus: current });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Menu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const listToSave = Array.isArray(cmsSettings.nav_menus) && cmsSettings.nav_menus.length > 0
                          ? cmsSettings.nav_menus
                          : DEFAULT_NAV_MENUS;
                        handleSaveCms('nav_menus', listToSave);
                      }}
                      className="px-4 py-1.5 rounded-xl bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Menus</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {(Array.isArray(cmsSettings.nav_menus) && cmsSettings.nav_menus.length > 0
                    ? cmsSettings.nav_menus
                    : DEFAULT_NAV_MENUS
                  ).map((menu: any, idx: number, arr: any[]) => (
                    <div key={menu.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="flex-1 w-full">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Menu Label</label>
                        <input
                          type="text"
                          value={menu.label || ''}
                          onChange={(e) => {
                            const updated = [...arr];
                            updated[idx] = { ...updated[idx], label: e.target.value };
                            setCmsSettings({ ...cmsSettings, nav_menus: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                          placeholder="e.g. Catalog"
                        />
                      </div>

                      <div className="flex-1 w-full">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Target (#section or /route)</label>
                        <input
                          type="text"
                          value={menu.target || ''}
                          onChange={(e) => {
                            const updated = [...arr];
                            updated[idx] = { ...updated[idx], target: e.target.value };
                            setCmsSettings({ ...cmsSettings, nav_menus: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                          placeholder="e.g. #flagship-section or /blog"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-3 sm:pt-4">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer px-2">
                          <input
                            type="checkbox"
                            checked={menu.isVisible !== false}
                            onChange={(e) => {
                              const updated = [...arr];
                              updated[idx] = { ...updated[idx], isVisible: e.target.checked };
                              setCmsSettings({ ...cmsSettings, nav_menus: updated });
                            }}
                            className="rounded text-[#C81E25] w-4 h-4"
                          />
                          <span>Visible</span>
                        </label>

                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            if (idx === 0) return;
                            const updated = [...arr];
                            [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
                            setCmsSettings({ ...cmsSettings, nav_menus: updated });
                          }}
                          className="px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                        >
                          &uarr;
                        </button>
                        <button
                          type="button"
                          disabled={idx === arr.length - 1}
                          onClick={() => {
                            if (idx === arr.length - 1) return;
                            const updated = [...arr];
                            [updated[idx + 1], updated[idx]] = [updated[idx], updated[idx + 1]];
                            setCmsSettings({ ...cmsSettings, nav_menus: updated });
                          }}
                          className="px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                        >
                          &darr;
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const updated = arr.filter((_: any, i: number) => i !== idx);
                            setCmsSettings({ ...cmsSettings, nav_menus: updated });
                          }}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          title="Delete Menu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 1. TOP MARQUEE CMS */}
            {cmsSubTab === 'marquee' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Top Running Marquee Items</h4>
                    <p className="text-xs text-slate-500">Add, edit, or remove ticker points running above the header</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const current = Array.isArray(cmsSettings.marquee_items) ? [...cmsSettings.marquee_items] : [];
                        current.push({
                          id: `m-${Date.now()}`,
                          iconName: 'Leaf',
                          text: '100% Ayurvedic Formulation • Dispatched in Plain Box',
                          isCoupon: false,
                          couponCode: '',
                        });
                        setCmsSettings({ ...cmsSettings, marquee_items: current });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Item</span>
                    </button>
                    <button
                      onClick={() => handleSaveCms('marquee_items', cmsSettings.marquee_items)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#111111] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Marquee</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {(Array.isArray(cmsSettings.marquee_items) && cmsSettings.marquee_items.length > 0
                    ? cmsSettings.marquee_items
                    : []
                  ).map((item: any, idx: number) => (
                    <div key={item.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="w-28 shrink-0">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Icon</label>
                        <select
                          value={item.iconName || 'Leaf'}
                          onChange={(e) => {
                            const updated = [...cmsSettings.marquee_items];
                            updated[idx].iconName = e.target.value;
                            setCmsSettings({ ...cmsSettings, marquee_items: updated });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                        >
                          <option value="Leaf">Leaf 🌿</option>
                          <option value="EyeOff">EyeOff 📦</option>
                          <option value="Lock">Lock 🔒</option>
                          <option value="Zap">Zap ⚡</option>
                          <option value="ShieldCheck">Shield 🛡️</option>
                          <option value="Star">Star ⭐</option>
                          <option value="Tag">Coupon Tag 🏷️</option>
                        </select>
                      </div>

                      <div className="flex-1 w-full">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Ticker Text</label>
                        <input
                          type="text"
                          value={item.text || ''}
                          onChange={(e) => {
                            const updated = [...cmsSettings.marquee_items];
                            updated[idx].text = e.target.value;
                            setCmsSettings({ ...cmsSettings, marquee_items: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                          placeholder="e.g. 100% Plain Unmarked Box • PT Logistics"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-4">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isCoupon || false}
                            onChange={(e) => {
                              const updated = [...cmsSettings.marquee_items];
                              updated[idx].isCoupon = e.target.checked;
                              setCmsSettings({ ...cmsSettings, marquee_items: updated });
                            }}
                            className="rounded"
                          />
                          <span>Coupon</span>
                        </label>

                        {item.isCoupon && (
                          <input
                            type="text"
                            value={item.couponCode || 'PLAY10'}
                            onChange={(e) => {
                              const updated = [...cmsSettings.marquee_items];
                              updated[idx].couponCode = e.target.value;
                              setCmsSettings({ ...cmsSettings, marquee_items: updated });
                            }}
                            className="w-20 px-2 py-1 rounded-lg border border-slate-300 text-xs font-mono font-bold bg-white"
                            placeholder="CODE"
                          />
                        )}

                        <button
                          onClick={() => {
                            const updated = cmsSettings.marquee_items.filter((_: any, i: number) => i !== idx);
                            setCmsSettings({ ...cmsSettings, marquee_items: updated });
                          }}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. REVIEWS CMS */}
            {cmsSubTab === 'reviews' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Customer Testimonials &amp; Verified Reviews</h4>
                    <p className="text-xs text-slate-500">Live testimonials showcased on home and product pages</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const current = Array.isArray(cmsSettings.testimonials) ? [...cmsSettings.testimonials] : [];
                        current.unshift({
                          id: `rev-${Date.now()}`,
                          name: 'New Verified Buyer',
                          location: 'Mumbai, Maharashtra',
                          product: 'Extend Long Last Delay Spray',
                          rating: 5,
                          date: 'Verified Buyer • Just now',
                          comment: 'Authentic Ayurvedic product with complete delivery privacy. Box arrived in plain packaging with no marks.',
                          avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451365/raftaar/images/ibyz3fyxtw0k3g3ctfez.jpg',
                        });
                        setCmsSettings({ ...cmsSettings, testimonials: current });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Review</span>
                    </button>
                    <button
                      onClick={() => handleSaveCms('testimonials', cmsSettings.testimonials)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#111111] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Reviews</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {(Array.isArray(cmsSettings.testimonials) && cmsSettings.testimonials.length > 0
                    ? cmsSettings.testimonials
                    : []
                  ).map((rev: any, idx: number) => (
                    <div key={rev.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Customer Name</label>
                          <input
                            type="text"
                            value={rev.name || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.testimonials];
                              updated[idx].name = e.target.value;
                              setCmsSettings({ ...cmsSettings, testimonials: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Location</label>
                          <input
                            type="text"
                            value={rev.location || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.testimonials];
                              updated[idx].location = e.target.value;
                              setCmsSettings({ ...cmsSettings, testimonials: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Product Name</label>
                          <input
                            type="text"
                            value={rev.product || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.testimonials];
                              updated[idx].product = e.target.value;
                              setCmsSettings({ ...cmsSettings, testimonials: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Rating (1-5)</label>
                          <select
                            value={rev.rating || 5}
                            onChange={(e) => {
                              const updated = [...cmsSettings.testimonials];
                              updated[idx].rating = Number(e.target.value);
                              setCmsSettings({ ...cmsSettings, testimonials: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                          >
                            <option value={5}>5 Stars ⭐⭐⭐⭐⭐</option>
                            <option value={4}>4 Stars ⭐⭐⭐⭐</option>
                            <option value={3}>3 Stars ⭐⭐⭐</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Review Feedback</label>
                        <textarea
                          rows={2}
                          value={rev.comment || ''}
                          onChange={(e) => {
                            const updated = [...cmsSettings.testimonials];
                            updated[idx].comment = e.target.value;
                            setCmsSettings({ ...cmsSettings, testimonials: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                        />
                      </div>

                      <div className="flex justify-between items-center pt-1">
                        <div className="flex-1 max-w-sm">
                          <input
                            type="text"
                            value={rev.avatar || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.testimonials];
                              updated[idx].avatar = e.target.value;
                              setCmsSettings({ ...cmsSettings, testimonials: updated });
                            }}
                            placeholder="Avatar image URL"
                            className="w-full px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] bg-white text-slate-600"
                          />
                        </div>
                        <button
                          onClick={() => {
                            const updated = cmsSettings.testimonials.filter((_: any, i: number) => i !== idx);
                            setCmsSettings({ ...cmsSettings, testimonials: updated });
                          }}
                          className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. FAQ CMS */}
            {cmsSubTab === 'faqs' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Frequently Asked Questions (FAQ)</h4>
                    <p className="text-xs text-slate-500">Manages question &amp; answer accordions on homepage</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const current = Array.isArray(cmsSettings.faqs) ? [...cmsSettings.faqs] : [];
                        current.push({
                          id: `faq-${Date.now()}`,
                          q: 'New Question regarding Playtime discreet delivery or usage?',
                          a: 'Detailed and reassuring answer explaining the discreet delivery and Ayurvedic science.',
                        });
                        setCmsSettings({ ...cmsSettings, faqs: current });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add FAQ</span>
                    </button>
                    <button
                      onClick={() => handleSaveCms('faqs', cmsSettings.faqs)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#111111] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save FAQs</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {(Array.isArray(cmsSettings.faqs) && cmsSettings.faqs.length > 0 ? cmsSettings.faqs : []).map(
                    (faq: any, idx: number) => (
                      <div key={faq.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <input
                            type="text"
                            value={faq.q || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.faqs];
                              updated[idx].q = e.target.value;
                              setCmsSettings({ ...cmsSettings, faqs: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-black text-[#050505] bg-white"
                            placeholder="Question"
                          />
                          <button
                            onClick={() => {
                              const updated = cmsSettings.faqs.filter((_: any, i: number) => i !== idx);
                              setCmsSettings({ ...cmsSettings, faqs: updated });
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete FAQ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={faq.a || ''}
                          onChange={(e) => {
                            const updated = [...cmsSettings.faqs];
                            updated[idx].a = e.target.value;
                            setCmsSettings({ ...cmsSettings, faqs: updated });
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-600 bg-white leading-relaxed font-medium"
                          placeholder="Answer"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* 4. TIMELINE CMS */}
            {cmsSubTab === 'timeline' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Clinical Absorption Milestones</h4>
                    <p className="text-xs text-slate-500">Live 4-step timeline slider displayed on product pages</p>
                  </div>
                  <button
                    onClick={() => handleSaveCms('timeline_steps', cmsSettings.timeline_steps)}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#111111] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Timeline</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {(Array.isArray(cmsSettings.timeline_steps) && cmsSettings.timeline_steps.length > 0
                    ? cmsSettings.timeline_steps
                    : []
                  ).map((step: any, idx: number) => (
                    <div key={step.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Time Label</label>
                          <input
                            type="text"
                            value={step.time || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.timeline_steps];
                              updated[idx].time = e.target.value;
                              setCmsSettings({ ...cmsSettings, timeline_steps: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Step Badge</label>
                          <input
                            type="text"
                            value={step.badge || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.timeline_steps];
                              updated[idx].badge = e.target.value;
                              setCmsSettings({ ...cmsSettings, timeline_steps: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Highlight</label>
                          <input
                            type="text"
                            value={step.highlight || ''}
                            onChange={(e) => {
                              const updated = [...cmsSettings.timeline_steps];
                              updated[idx].highlight = e.target.value;
                              setCmsSettings({ ...cmsSettings, timeline_steps: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Headline</label>
                        <input
                          type="text"
                          value={step.headline || ''}
                          onChange={(e) => {
                            const updated = [...cmsSettings.timeline_steps];
                            updated[idx].headline = e.target.value;
                            setCmsSettings({ ...cmsSettings, timeline_steps: updated });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-black bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Description</label>
                        <textarea
                          rows={2}
                          value={step.description || ''}
                          onChange={(e) => {
                            const updated = [...cmsSettings.timeline_steps];
                            updated[idx].description = e.target.value;
                            setCmsSettings({ ...cmsSettings, timeline_steps: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. STANDARDS GRID CMS */}
            {cmsSubTab === 'standards' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Ayurvedic Science &amp; Standards Grid</h4>
                    <p className="text-xs text-slate-500">6-Card clinical guarantee cards on homepage</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const current = Array.isArray(cmsSettings.standards_grid) ? [...cmsSettings.standards_grid] : [];
                        current.push({
                          id: `std-${Date.now()}`,
                          iconName: 'Leaf',
                          title: 'NEW STANDARD',
                          description: 'Description of the clinical standard or AYUSH certification.',
                        });
                        setCmsSettings({ ...cmsSettings, standards_grid: current });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Card</span>
                    </button>
                    <button
                      onClick={() => handleSaveCms('standards_grid', cmsSettings.standards_grid)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#111111] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Grid</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(Array.isArray(cmsSettings.standards_grid) && cmsSettings.standards_grid.length > 0
                    ? cmsSettings.standards_grid
                    : []
                  ).map((card: any, idx: number) => (
                    <div key={card.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={card.iconName || 'Zap'}
                          onChange={(e) => {
                            const updated = [...cmsSettings.standards_grid];
                            updated[idx].iconName = e.target.value;
                            setCmsSettings({ ...cmsSettings, standards_grid: updated });
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                        >
                          <option value="Zap">Zap ⚡</option>
                          <option value="ShieldCheck">Shield 🛡️</option>
                          <option value="Sparkles">Sparkles ✨</option>
                          <option value="EyeOff">Plain Box 📦</option>
                          <option value="Stethoscope">Doctor 🩺</option>
                          <option value="Leaf">Leaf 🌿</option>
                        </select>
                        <button
                          onClick={() => {
                            const updated = cmsSettings.standards_grid.filter((_: any, i: number) => i !== idx);
                            setCmsSettings({ ...cmsSettings, standards_grid: updated });
                          }}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => {
                          const updated = [...cmsSettings.standards_grid];
                          updated[idx].title = e.target.value;
                          setCmsSettings({ ...cmsSettings, standards_grid: updated });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-black uppercase bg-white"
                        placeholder="Card Title"
                      />
                      <textarea
                        rows={2}
                        value={card.description || ''}
                        onChange={(e) => {
                          const updated = [...cmsSettings.standards_grid];
                          updated[idx].description = e.target.value;
                          setCmsSettings({ ...cmsSettings, standards_grid: updated });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-600 font-medium"
                        placeholder="Card Description"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. FOOTER CMS */}
            {cmsSubTab === 'footer' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-base font-black text-[#050505]">Footer &amp; Store Contact Information</h4>
                    <p className="text-xs text-slate-500">Live contact details, registered address, and hours</p>
                  </div>
                  <button
                    onClick={() => handleSaveCms('footer_config', cmsSettings.footer_config)}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#111111] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Footer</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Customer Care Phone</label>
                    <input
                      type="text"
                      value={cmsSettings.footer_config?.phone || ''}
                      onChange={(e) =>
                        setCmsSettings({
                          ...cmsSettings,
                          footer_config: { ...cmsSettings.footer_config, phone: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Support Email</label>
                    <input
                      type="email"
                      value={cmsSettings.footer_config?.email || ''}
                      onChange={(e) =>
                        setCmsSettings({
                          ...cmsSettings,
                          footer_config: { ...cmsSettings.footer_config, email: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Working Hours</label>
                    <input
                      type="text"
                      value={cmsSettings.footer_config?.workingHours || ''}
                      onChange={(e) =>
                        setCmsSettings({
                          ...cmsSettings,
                          footer_config: { ...cmsSettings.footer_config, workingHours: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Company Registered Name</label>
                    <input
                      type="text"
                      value={cmsSettings.footer_config?.companyName || ''}
                      onChange={(e) =>
                        setCmsSettings({
                          ...cmsSettings,
                          footer_config: { ...cmsSettings.footer_config, companyName: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Registered Address</label>
                    <input
                      type="text"
                      value={cmsSettings.footer_config?.companyAddress || ''}
                      onChange={(e) =>
                        setCmsSettings({
                          ...cmsSettings,
                          footer_config: { ...cmsSettings.footer_config, companyAddress: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 7. HERO & PROMO BANNER CMS */}
            {cmsSubTab === 'banner' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <h4 className="text-base font-black text-[#050505]">Hero Headline &amp; Subtitle CMS</h4>
                      <p className="text-xs text-slate-500">Customizes the main homepage hero copy</p>
                    </div>
                    <button
                      onClick={() => handleSaveCms('hero_section', cmsSettings.hero_section)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#111111] via-[#1A1A1A] to-[#dc2626] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Hero</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Heading Prefix</label>
                      <input
                        type="text"
                        value={cmsSettings.hero_section?.heading1 || ''}
                        onChange={(e) =>
                          setCmsSettings({
                            ...cmsSettings,
                            hero_section: { ...cmsSettings.hero_section, heading1: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Subtitle Description</label>
                      <textarea
                        rows={3}
                        value={cmsSettings.hero_section?.subtitle || ''}
                        onChange={(e) =>
                          setCmsSettings({
                            ...cmsSettings,
                            hero_section: { ...cmsSettings.hero_section, subtitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <h4 className="text-base font-black text-[#050505]">Top Announcement Bar &amp; Flash Ticker</h4>
                      <p className="text-xs text-slate-500">Updates live across all pages instantly</p>
                    </div>
                    <button
                      onClick={() => handleSaveCms('promo_banner', cmsSettings.promo_banner)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#111111] via-[#1A1A1A] to-[#dc2626] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Banner</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Ticker Discretion Notice</label>
                      <input
                        type="text"
                        value={cmsSettings.promo_banner?.tickerText || ''}
                        onChange={(e) =>
                          setCmsSettings({
                            ...cmsSettings,
                            promo_banner: { ...cmsSettings.promo_banner, tickerText: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Featured Coupon Code</label>
                      <input
                        type="text"
                        value={cmsSettings.promo_banner?.couponCode || ''}
                        onChange={(e) =>
                          setCmsSettings({
                            ...cmsSettings,
                            promo_banner: { ...cmsSettings.promo_banner, couponCode: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 6: VIDEOS & REELS */}
        {activeTab === 'videos' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-[#050505]">Creator Reels &amp; Video Reviews</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Dynamic influencer unboxings, medical breakdowns, and review videos stored in MongoDB
                </p>
              </div>
              <button
                onClick={() => setShowAddVideoModal(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#050505] to-rose-600 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Video Reel</span>
              </button>
            </div>

            {/* Video Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {videos.map((vid) => (
                <div
                  key={vid.id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-[9/12] w-full bg-slate-950 overflow-hidden group">
                    <video
                      src={vid.videoUrl}
                      poster={vid.poster}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[11px] font-bold border border-white/20">
                      <div className="relative w-5 h-5 rounded-full overflow-hidden shrink-0">
                        <Image src={vid.avatar} alt={vid.creatorName} fill className="object-cover" />
                      </div>
                      <span className="truncate">{vid.creatorName}</span>
                    </div>

                    <div className="absolute top-3 right-3 z-10">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          vid.isPublished ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {vid.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="font-mono text-slate-600">{vid.creatorHandle}</span>
                        <span className="font-bold text-amber-500">{'★'.repeat(vid.rating || 5)}</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium italic line-clamp-2">
                        &ldquo;{vid.quote}&rdquo;
                      </p>
                    </div>

                    {/* Linked Product Box */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-[#050505] truncate">{vid.productName}</p>
                        <p className="text-rose-600 font-black">₹{vid.productPrice}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{vid.views} views</span>
                    </div>

                    {/* Card Actions */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleVideoPublished(vid)}
                        className="text-xs font-bold text-slate-600 hover:text-[#050505] transition-colors cursor-pointer"
                      >
                        {vid.isPublished ? 'Hide from Store' : 'Publish to Store'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setEditingVideo(vid)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                          title="Edit Video Reel"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteVideo(vid.id)}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                          title="Delete Video Reel"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: CLOUDINARY MEDIA MANAGER */}
        {activeTab === 'media' && <CloudinaryMediaManager />}

        {/* TAB 8: DATABASE STATUS */}
        {activeTab === 'database' && (
          <div className="p-6 space-y-6 max-w-3xl">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-base font-black text-[#050505]">MongoDB Atlas Connection Health</h3>
              
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Database Name:</span>
                  <span className="font-bold text-[#050505]">playtime</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Cluster:</span>
                  <span className="font-bold text-[#050505]">atlas-j9691g-shard-0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">State:</span>
                  <span className="font-bold text-emerald-600">ReadyState: 1 (Connected)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Auth Mechanism:</span>
                  <span className="font-bold text-blue-600">SCRAM-SHA-1 / SSL Verified</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Live Health Endpoint (/api/health):</span>
                  <span className={`font-bold ${healthStatus?.status === 'ok' ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {healthStatus ? `${healthStatus.status.toUpperCase()} (${healthStatus.latencyMs}ms)` : 'Click Check Health'}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-[#050505]">Server Health &amp; Auto-Restart Check</h4>
                  <p className="text-[11px] text-slate-500">Tests MongoDB ping &amp; Circuit Breakers (`pm2 start ecosystem.config.cjs` for auto-restart)</p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchAllData()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs shrink-0"
                >
                  Check Server Health
                </button>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-[#050505]">Full Database Backup (JSON Snapshot)</h4>
                  <p className="text-[11px] text-slate-500">Download a complete backup of Products, Orders, Customers, Coupons, Settings &amp; Videos</p>
                </div>
                <a
                  href="/api/cron/backup"
                  download
                  className="px-4 py-2 rounded-xl bg-[#050505] hover:bg-[#EB1B23] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs text-center shrink-0"
                >
                  Download DB Backup
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-[#050505]">Catalog &amp; Sample Data Reset</h4>
                  <p className="text-[11px] text-slate-500">Resets or synchronizes all default products, packs, and coupons</p>
                </div>
                <button
                  onClick={handleReseedDb}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors cursor-pointer shadow-xs shrink-0"
                >
                  Synchronize Default Seed
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CUSTOMERS & INTERACTIONS */}
        {activeTab === 'customers' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-[#050505]">Logged-In Customers &amp; Product Activity</h2>
                <p className="text-xs text-slate-500">
                  Track who logged in and which products each customer viewed. Click any name for full page details.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
                <ExpandingSearchBar
                  value={customerSearch}
                  onChange={setCustomerSearch}
                  placeholder="Search by name, phone, email, city..."
                  ariaLabel="Search customers"
                  variant="light"
                  expandedWidthClass="w-full sm:w-72"
                />
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      `raftaar-customers-${new Date().toISOString().slice(0, 10)}.csv`,
                      ['Name', 'Phone', 'Email', 'City', 'Orders', 'Total Spent (INR)', 'Logins', 'Last Active'],
                      customers.map((c: any) => [
                        c.name || 'Raftaar Member',
                        c.phone || '',
                        c.email || '',
                        c.city || '',
                        c.ordersCount || 0,
                        c.totalSpent || 0,
                        c.loginCount || 1,
                        c.lastLoginAt ? new Date(c.lastLoginAt).toISOString() : '',
                      ])
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#050505] hover:bg-[#EB1B23] text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
                >
                  Export CSV
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Phone / Email</th>
                      <th className="py-3 px-4">Orders / Spent</th>
                      <th className="py-3 px-4">Logins</th>
                      <th className="py-3 px-4">Last Active</th>
                      <th className="py-3 px-4">Products Interacted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {(() => {
                      const q = debouncedCustomerSearch.trim().toLowerCase();
                      const filteredCustomers = !q
                        ? customers
                        : customers.filter(
                            (c: any) =>
                              (c.name || '').toLowerCase().includes(q) ||
                              (c.phone || '').toLowerCase().includes(q) ||
                              (c.email || '').toLowerCase().includes(q) ||
                              (c.city || '').toLowerCase().includes(q)
                          );
                      if (filteredCustomers.length === 0) {
                        return (
                          <tr>
                            <td colSpan={6} className="py-12 px-4 text-center">
                              <p className="text-sm font-bold text-slate-800">
                                {q ? `No customers matching "${q}"` : 'No customer logins recorded yet'}
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                {q
                                  ? 'Try a different name, phone number, or city.'
                                  : 'Logged-in customers and their viewed products will appear here automatically.'}
                              </p>
                              {q && (
                                <button
                                  type="button"
                                  onClick={() => setCustomerSearch('')}
                                  className="mt-3 px-4 py-1.5 rounded-full bg-[#050505] text-white text-xs font-bold cursor-pointer hover:bg-[#EB1B23]"
                                >
                                  Clear Search
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      }
                      return filteredCustomers.map((c: any) => (
                        <tr
                          key={c._id || c.phone}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <Link
                              href={`/admin/customers/${encodeURIComponent(c.customerId || c._id)}`}
                              className="font-bold text-[#050505] hover:text-[#EB1B23] underline decoration-slate-300 underline-offset-2 inline-flex items-center gap-1"
                            >
                              <span>{c.name || 'Raftaar Member'}</span>
                              <ExternalLink className="w-3 h-3 opacity-60" />
                            </Link>
                            {c.city && <p className="text-[10px] text-slate-400">{c.city}</p>}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-mono text-slate-800">{c.phone}</p>
                            {c.email && <p className="text-[11px] text-slate-500">{c.email}</p>}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-[#050505]">{c.ordersCount || 0} orders</p>
                            <p className="text-[11px] text-emerald-700 font-semibold">
                              ₹{(c.totalSpent || 0).toLocaleString('en-IN')}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">{c.loginCount || 1}</td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {c.lastLoginAt ? new Date(c.lastLoginAt).toLocaleString() : '—'}
                          </td>
                          <td className="py-3.5 px-4">
                            {Array.isArray(c.viewedProducts) && c.viewedProducts.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {c.viewedProducts.slice(0, 5).map((vp: any, idx: number) => (
                                  <span
                                    key={`${vp.productId}-${idx}`}
                                    className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700"
                                  >
                                    {vp.productName || vp.productId}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">No product views yet</span>
                            )}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ABANDONED CARTS */}
        {activeTab === 'abandoned' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-lg font-black text-[#050505]">Abandoned Cart Recovery</h2>
              <p className="text-xs text-slate-500">
                Customers who entered their mobile number at checkout but haven&apos;t completed their order yet.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Cart Items</th>
                      <th className="py-3 px-4">Subtotal</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Updated</th>
                      <th className="py-3 px-4 text-right">Recovery</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {abandonedCarts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                          No abandoned carts recorded yet.
                        </td>
                      </tr>
                    ) : (
                      abandonedCarts.map((ac: any) => (
                        <tr key={ac._id || ac.phone}>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-[#050505]">{ac.name || 'Shopper'}</p>
                            <p className="font-mono text-slate-600">{ac.phone}</p>
                            {ac.email && <p className="text-[11px] text-slate-400">{ac.email}</p>}
                          </td>
                          <td className="py-3.5 px-4">
                            {(ac.items || []).map((it: any, i: number) => (
                              <div key={i} className="text-[11px]">
                                <strong>{it.quantity}x</strong> {it.productName} ({it.packLabel})
                              </div>
                            ))}
                          </td>
                          <td className="py-3.5 px-4 font-black">₹{(ac.subtotal || 0).toLocaleString('en-IN')}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                ac.status === 'recovered'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {ac.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {ac.updatedAt ? new Date(ac.updatedAt).toLocaleString() : '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={`https://wa.me/91${String(ac.phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                                `Hi ${ac.name || 'there'}, your Raftaar wellness bag (₹${ac.subtotal || 0}) is still waiting! Complete your discreet order now and use code PLAY10 for 10% OFF.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                            >
                              WhatsApp Remind
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PRODUCT REVIEWS MODERATION */}
        {activeTab === 'reviews' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-lg font-black text-[#050505]">Customer Product Reviews</h2>
              <p className="text-xs text-slate-500">
                Approve or hide customer-submitted reviews before they appear on product pages.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Rating &amp; Review</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {reviewsList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 px-4 text-center text-slate-500">
                          No customer reviews submitted yet.
                        </td>
                      </tr>
                    ) : (
                      reviewsList.map((rev: any) => (
                        <tr key={rev._id}>
                          <td className="py-3.5 px-4 font-bold text-[#050505]">
                            {rev.productName || rev.productId}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold">{rev.customerName}</p>
                            {rev.customerPhone && <p className="text-[11px] font-mono text-slate-500">{rev.customerPhone}</p>}
                          </td>
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="text-amber-500 font-bold">{'★'.repeat(rev.rating || 5)} &bull; <span className="text-[#050505]">{rev.title}</span></p>
                            <p className="text-[11px] text-slate-600 mt-0.5">{rev.comment}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                rev.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rev.isApproved ? 'Approved' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleToggleReview(rev)}
                              className="px-3 py-1 rounded-lg bg-[#050505] hover:bg-[#EB1B23] text-white text-[11px] font-bold cursor-pointer"
                            >
                              {rev.isApproved ? 'Hide' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev._id)}
                              className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ONE-CLICK FEATURE FLAGS */}
        {activeTab === 'flags' && (
          <div className="p-6 space-y-6 max-w-3xl">
            <div>
              <h2 className="text-lg font-black text-[#050505]">One-Click Feature Flags</h2>
              <p className="text-xs text-slate-500">
                Instantly turn any storefront feature ON or OFF without redeploying code.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100">
              {[
                { key: 'enableCod', label: 'Cash on Delivery (COD)', desc: 'Allow customers to place COD orders at checkout' },
                { key: 'enableReviews', label: 'Customer Product Reviews', desc: 'Show & accept customer product reviews' },
                { key: 'enableSpinWheel', label: 'Spin & Win Promo Wheel', desc: 'Show interactive discount wheel popup' },
                { key: 'enableOrderTracking', label: 'Public Order Tracking (/track-order)', desc: 'Allow order status lookup by Order ID + Phone' },
                { key: 'enableMaintenanceMode', label: 'Maintenance / Pause Mode', desc: 'Show maintenance notice across the storefront' },
              ].map((flag) => {
                const currentFlags = { ...DEFAULT_FEATURE_FLAGS, ...(cmsSettings.feature_flags || {}) };
                const isOn = Boolean((currentFlags as any)[flag.key]);
                return (
                  <div key={flag.key} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-[#050505]">{flag.label}</p>
                      <p className="text-[11px] text-slate-500">{flag.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveCms('feature_flags', {
                          ...currentFlags,
                          [flag.key]: !isOn,
                        })
                      }
                      className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors shrink-0 ${
                        isOn ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isOn ? 'ON' : 'OFF'}
                    </button>
                  </div>
                );
              })}

              {/* Custom Maintenance Message */}
              <div className="p-4 space-y-2 bg-slate-50/60">
                <label className="block text-xs font-bold text-[#050505]">
                  Maintenance Screen Message (Shown when Maintenance Mode is ON)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="We are performing a scheduled upgrade — back shortly!"
                    value={
                      cmsSettings.feature_flags?.maintenanceMessage ??
                      DEFAULT_FEATURE_FLAGS.maintenanceMessage
                    }
                    onChange={(e) =>
                      setCmsSettings((prev: any) => ({
                        ...prev,
                        feature_flags: {
                          ...DEFAULT_FEATURE_FLAGS,
                          ...(prev.feature_flags || {}),
                          maintenanceMessage: e.target.value,
                        },
                      }))
                    }
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveCms('feature_flags', {
                        ...DEFAULT_FEATURE_FLAGS,
                        ...(cmsSettings.feature_flags || {}),
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-[#050505] hover:bg-[#EB1B23] text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    Save Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ERROR TRACKING LOGS */}
        {activeTab === 'errors' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-lg font-black text-[#050505]">Live Error Tracking</h2>
              <p className="text-xs text-slate-500">
                Runtime errors captured automatically before users report them.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Source &amp; URL</th>
                      <th className="py-3 px-4">Error Message</th>
                      <th className="py-3 px-4">Hits</th>
                      <th className="py-3 px-4">Last Seen</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {errorLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 px-4 text-center text-emerald-700 font-bold">
                          No runtime errors logged — everything is running cleanly!
                        </td>
                      </tr>
                    ) : (
                      errorLogs.map((errItem: any) => (
                        <tr key={errItem._id}>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold uppercase">
                              {errItem.source}
                            </span>
                            {errItem.url && <p className="text-[11px] font-mono text-slate-500 mt-1">{errItem.url}</p>}
                          </td>
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-bold text-[#050505]">{errItem.message}</p>
                            {errItem.digest && <p className="text-[10px] font-mono text-slate-400">#{errItem.digest}</p>}
                          </td>
                          <td className="py-3.5 px-4 font-bold">{errItem.occurrences || 1}x</td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {errItem.lastSeenAt ? new Date(errItem.lastSeenAt).toLocaleString() : '—'}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                errItem.resolved ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {errItem.resolved ? 'Resolved' : 'Open'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleToggleErrorResolved(errItem)}
                              className="px-3 py-1 rounded-lg bg-[#050505] hover:bg-[#EB1B23] text-white text-[11px] font-bold cursor-pointer"
                            >
                              {errItem.resolved ? 'Reopen' : 'Resolve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteError(errItem._id)}
                              className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FULL ORDER DETAIL MODAL (Timeline, Product Images, Print Invoice, WhatsApp Dispatch) */}
      {selectedOrderDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Order Details</p>
                <h3 className="text-lg font-black font-mono text-[#050505]">{selectedOrderDetail.orderId}</h3>
                <p className="text-xs text-slate-500">{new Date(selectedOrderDetail.createdAt).toLocaleString()}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderDetail(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Visual Timeline */}
            <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase bg-slate-50 p-3 rounded-2xl border border-slate-200 overflow-x-auto">
              {['pending', 'confirmed', 'dispatched', 'in_transit', 'delivered'].map((step, idx, arr) => {
                const currentIdx = arr.indexOf(selectedOrderDetail.fulfillmentStatus);
                const done = currentIdx >= idx;
                return (
                  <div key={step} className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-2.5 py-1 rounded-full ${done ? 'bg-emerald-600 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>
                      {step.replace('_', ' ')}
                    </span>
                    {idx < arr.length - 1 && <span className="text-slate-300">&rarr;</span>}
                  </div>
                );
              })}
            </div>

            {/* Customer Info + Link */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-black text-[#050505]">{selectedOrderDetail.customer.name}</p>
                <p className="font-mono text-slate-700">{selectedOrderDetail.customer.phone}</p>
                {selectedOrderDetail.customer.email && (
                  <p className="text-slate-500">{selectedOrderDetail.customer.email}</p>
                )}
                <p className="text-slate-600">
                  {selectedOrderDetail.customer.address}, {selectedOrderDetail.customer.city} - {selectedOrderDetail.customer.pincode}
                </p>
              </div>
              <Link
                href={`/admin/customers/${encodeURIComponent(`ord_cust_${selectedOrderDetail.customer.phone.replace(/\D/g, '').slice(-10)}`)}`}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-[#050505] shrink-0 text-center"
              >
                View Customer Page &rarr;
              </Link>
            </div>

            {/* Ordered Items with Images */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">Items Ordered</h4>
              <div className="space-y-2">
                {selectedOrderDetail.items?.map((item: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden relative shrink-0">
                          <Image src={item.image} alt={item.productName} fill className="object-cover" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-[#050505]">{item.productName}</p>
                        <p className="text-[11px] text-slate-500">{item.packLabel} &bull; Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-black text-[#050505]">₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions: Print, WhatsApp, Dispatch Desk */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#050505] cursor-pointer"
                >
                  Print Discreet Slip
                </button>
                <a
                  href={`https://wa.me/91${selectedOrderDetail.customer.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                    `Hi ${selectedOrderDetail.customer.name}, your Raftaar order ${selectedOrderDetail.orderId} status is "${selectedOrderDetail.fulfillmentStatus}".${
                      selectedOrderDetail.tracking?.trackingNumber
                        ? ` Tracking (${selectedOrderDetail.tracking.courierPartner || 'Courier'}): ${selectedOrderDetail.tracking.trackingNumber}`
                        : ''
                    }`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  WhatsApp Update
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  const ord = selectedOrderDetail;
                  setSelectedOrderDetail(null);
                  setFulfillmentModalOrder(ord);
                  setNewStatus(ord.fulfillmentStatus);
                  setCourierPartner(ord.tracking?.courierPartner || 'BlueDart Air');
                  setTrackingNumber(ord.tracking?.trackingNumber || '');
                }}
                className="px-4 py-2 rounded-xl bg-[#050505] hover:bg-[#EB1B23] text-white text-xs font-bold cursor-pointer"
              >
                Open Dispatch Desk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-black text-[#050505] mb-4">Edit Product in MongoDB</h3>
            
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Title</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={editingProduct.tagline}
                  onChange={(e) => setEditingProduct({ ...editingProduct, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.basePrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, basePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.originalPrice || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stock Status</label>
                  <select
                    value={editingProduct.inStock ? 'true' : 'false'}
                    onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.value === 'true' })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  >
                    <option value="true">In Stock</option>
                    <option value="false">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={(editingProduct as any).stockCount ?? 100}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stockCount: Math.max(0, Number(e.target.value)) } as any)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Custom Badge Text</label>
                  <input
                    type="text"
                    placeholder="e.g. #1 Bestseller, Doctor Pick"
                    value={editingProduct.badge || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Badge Color</label>
                  <select
                    value={(editingProduct as any).badgeType || 'red'}
                    onChange={(e) => setEditingProduct({ ...editingProduct, badgeType: e.target.value } as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  >
                    <option value="red">Red (Signature)</option>
                    <option value="green">Green (Ayurvedic)</option>
                    <option value="blue">Blue (Clinical)</option>
                    <option value="silver">Silver (Luxury)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((editingProduct as any).isBestseller)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isBestseller: e.target.checked } as any)}
                    className="rounded border-slate-300"
                  />
                  <span>Bestseller Badge</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((editingProduct as any).isNewArrival)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked } as any)}
                    className="rounded border-slate-300"
                  />
                  <span>New Arrival Badge</span>
                </label>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <SquashToggle
                    checked={Boolean((editingProduct as any).coverVideo)}
                    onChange={(val) => setEditingProduct({ ...editingProduct, coverVideo: val } as any)}
                    label="Use Video as Card Cover"
                    activeColorClass="bg-[#EB1B23]"
                  />
                </div>
              </div>

              <CloudinaryMediaUpload
                label="Main Cover Image"
                value={editingProduct.image}
                onChange={(url) => setEditingProduct({ ...editingProduct, image: url })}
                folder="playtime/products"
                resourceType="image"
              />

              <CloudinaryMediaUpload
                label="Product Demo Video (MP4 / WebM)"
                value={editingProduct.videoUrl || ''}
                onChange={(url) => setEditingProduct({ ...editingProduct, videoUrl: url })}
                folder="playtime/videos"
                resourceType="video"
                placeholder="https://res.cloudinary.com/... or cloud MP4 URL"
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Video Slot Position (Out of 6 Media Slots)
                </label>
                <select
                  value={(editingProduct as any).videoSlot || 6}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, videoSlot: Number(e.target.value) } as any)
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <option value={1}>Slot 1 (First Position)</option>
                  <option value={2}>Slot 2</option>
                  <option value={3}>Slot 3</option>
                  <option value={4}>Slot 4</option>
                  <option value={5}>Slot 5</option>
                  <option value={6}>Slot 6 (Last Position)</option>
                </select>
              </div>

              <div className="space-y-2">
                <CloudinaryMultiImageUpload
                  label="Gallery Images (Cloudinary Multi-Upload)"
                  urls={
                    typeof (editingProduct as any).galleryText === 'string'
                      ? (editingProduct as any).galleryText.split('\n').map((u: string) => u.trim()).filter(Boolean)
                      : editingProduct.images?.map((im: any) => typeof im === 'string' ? im : im.url).filter(Boolean) || []
                  }
                  onChange={(newUrls) => {
                    setEditingProduct({
                      ...editingProduct,
                      images: newUrls.map((u) => ({ url: u })),
                      galleryText: newUrls.join('\n'),
                    });
                  }}
                  folder="playtime/products"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Or edit Gallery URLs directly (1 URL per line):
                  </label>
                  <textarea
                    rows={2}
                    placeholder="https://res.cloudinary.com/...&#10;https://res.cloudinary.com/..."
                    value={
                      typeof (editingProduct as any).galleryText === 'string'
                        ? (editingProduct as any).galleryText
                        : editingProduct.images?.map((im: any) => im.url).join('\n') || ''
                    }
                    onChange={(e) =>
                      setEditingProduct({ ...(editingProduct as any), galleryText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveProduct(editingProduct)}
                  className="px-5 py-2 rounded-xl bg-[#050505] text-white hover:bg-blue-950 text-xs font-black uppercase tracking-wider cursor-pointer shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-black text-[#050505] mb-4">Add New Product to Catalog</h3>
            
            <form onSubmit={handleCreateProduct} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Natural Organic Aloe Glide (100ml)"
                  value={newProductData.name}
                  onChange={(e) => setNewProductData({ ...newProductData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure water-based intimacy lubricant safe for sensitive skin"
                  value={newProductData.tagline}
                  onChange={(e) => setNewProductData({ ...newProductData, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newProductData.category}
                    onChange={(e) => setNewProductData({ ...newProductData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  >
                    <option value="extend">Extend Range</option>
                    <option value="supplements">Supplements &amp; Shilajit</option>
                    <option value="lubes">Lubricants &amp; Glides</option>
                    <option value="couples">Couples &amp; Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={newProductData.basePrice}
                    onChange={(e) => setNewProductData({ ...newProductData, basePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Custom Badge Text</label>
                  <input
                    type="text"
                    placeholder="e.g. #1 Bestseller, Doctor Pick"
                    value={newProductData.badge || ''}
                    onChange={(e) => setNewProductData({ ...newProductData, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Badge Color</label>
                  <select
                    value={(newProductData as any).badgeType || 'red'}
                    onChange={(e) => setNewProductData({ ...newProductData, badgeType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  >
                    <option value="red">Red (Signature)</option>
                    <option value="green">Green (Ayurvedic)</option>
                    <option value="blue">Blue (Clinical)</option>
                    <option value="silver">Silver (Luxury)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((newProductData as any).isBestseller)}
                    onChange={(e) => setNewProductData({ ...newProductData, isBestseller: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>Bestseller Badge</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((newProductData as any).isNewArrival)}
                    onChange={(e) => setNewProductData({ ...newProductData, isNewArrival: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>New Arrival Badge</span>
                </label>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <SquashToggle
                    checked={Boolean((newProductData as any).coverVideo)}
                    onChange={(val) => setNewProductData({ ...newProductData, coverVideo: val })}
                    label="Use Video as Card Cover"
                    activeColorClass="bg-[#EB1B23]"
                  />
                </div>
              </div>

              <CloudinaryMediaUpload
                label="Main Cover Image"
                value={newProductData.image}
                onChange={(url) => setNewProductData({ ...newProductData, image: url })}
                folder="playtime/products"
                resourceType="image"
              />

              <CloudinaryMediaUpload
                label="Product Demo Video (MP4 / WebM)"
                value={newProductData.videoUrl || ''}
                onChange={(url) => setNewProductData({ ...newProductData, videoUrl: url })}
                folder="playtime/videos"
                resourceType="video"
                placeholder="https://res.cloudinary.com/... or cloud MP4 URL"
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Video Slot Position (Out of 6 Media Slots)
                </label>
                <select
                  value={(newProductData as any).videoSlot || 6}
                  onChange={(e) =>
                    setNewProductData({ ...newProductData, videoSlot: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <option value={1}>Slot 1 (First Position)</option>
                  <option value={2}>Slot 2</option>
                  <option value={3}>Slot 3</option>
                  <option value={4}>Slot 4</option>
                  <option value={5}>Slot 5</option>
                  <option value={6}>Slot 6 (Last Position)</option>
                </select>
              </div>

              <div className="space-y-2">
                <CloudinaryMultiImageUpload
                  label="Gallery Images (Cloudinary Multi-Upload)"
                  urls={
                    newProductData.galleryImagesText
                      ? newProductData.galleryImagesText.split('\n').map((u: string) => u.trim()).filter(Boolean)
                      : []
                  }
                  onChange={(newUrls) => {
                    setNewProductData({
                      ...newProductData,
                      galleryImagesText: newUrls.join('\n'),
                    });
                  }}
                  folder="playtime/products"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Or edit Gallery URLs directly (1 URL per line):
                  </label>
                  <textarea
                    rows={2}
                    placeholder="https://res.cloudinary.com/...&#10;https://res.cloudinary.com/..."
                    value={newProductData.galleryImagesText || ''}
                    onChange={(e) => setNewProductData({ ...newProductData, galleryImagesText: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#050505] text-white text-xs font-black uppercase tracking-wider cursor-pointer shadow-md"
                >
                  Create In MongoDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DISPATCH / FULFILLMENT MODAL */}
      {fulfillmentModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-black text-[#050505] mb-1">Discreet Fulfillment Desk</h3>
            <p className="text-xs text-slate-500 mb-4">Update Order #{fulfillmentModalOrder.orderId}</p>

            <form onSubmit={handleUpdateOrderStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fulfillment Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="dispatched">Dispatched (Courier Picked Up)</option>
                  <option value="in_transit">In Transit</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="return_requested">Return Requested</option>
                  <option value="returned">Returned (Received)</option>
                  <option value="rto">RTO (Return to Origin)</option>
                </select>
              </div>

              {['return_requested', 'returned', 'rto'].includes(newStatus) && (
                <div className="p-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E6E2DA] space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      Return / RTO Reason
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Customer unreachable / Wrong pack"
                      value={returnReasonInput}
                      onChange={(e) => setReturnReasonInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6E2DA] bg-white text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      Refund Status
                    </label>
                    <select
                      value={refundStatusInput}
                      onChange={(e) => setRefundStatusInput(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6E2DA] bg-white text-xs font-bold"
                    >
                      <option value="none">N/A (COD Unpaid)</option>
                      <option value="pending">Refund Pending</option>
                      <option value="processed">Refund Processed</option>
                      <option value="rejected">Refund Rejected</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Courier Partner</label>
                <select
                  value={courierPartner}
                  onChange={(e) => setCourierPartner(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <option value="BlueDart Air">BlueDart Air (Discreet Packaging)</option>
                  <option value="Delhivery Express">Delhivery Express</option>
                  <option value="Shadowfax Local">Shadowfax Local</option>
                  <option value="DTDC Surface">DTDC Surface</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tracking Number (AWB)</label>
                <input
                  type="text"
                  placeholder="e.g. BLUEDART-99210293"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px]">
                <strong>Plain Packaging Verified:</strong> Dispatched under entity name &ldquo;PT Logistics&rdquo; with 100% plain outer tape.
              </div>

              <div className="pt-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setFulfillmentModalOrder(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#050505] text-white text-xs font-black uppercase tracking-wider cursor-pointer shadow-md"
                >
                  Save Dispatch Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD COUPON MODAL */}
      {showAddCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-black text-[#050505] mb-4">Create Promo Code</h3>

            <form onSubmit={handleCreateCoupon} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SECRET25"
                  value={newCouponData.code}
                  onChange={(e) => setNewCouponData({ ...newCouponData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-black uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Discount %</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={90}
                  value={newCouponData.discountValue}
                  onChange={(e) => setNewCouponData({ ...newCouponData, discountValue: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Minimum Order Amount (₹)</label>
                <input
                  type="number"
                  value={newCouponData.minSpend}
                  onChange={(e) => setNewCouponData({ ...newCouponData, minSpend: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddCouponModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#050505] text-white text-xs font-black uppercase cursor-pointer shadow-md"
                >
                  Create Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD VIDEO REEL MODAL */}
      {showAddVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-black text-[#050505] mb-4">Add Creator Video Reel to MongoDB</h3>

            <form onSubmit={handleCreateVideo} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Creator Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ananya Mehta"
                    value={newVideoData.creatorName || ''}
                    onChange={(e) => setNewVideoData({ ...newVideoData, creatorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Creator Handle</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. @dr.ananya.wellness"
                    value={newVideoData.creatorHandle || ''}
                    onChange={(e) => setNewVideoData({ ...newVideoData, creatorHandle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <CloudinaryMediaUpload
                label="Video MP4 / Reel URL"
                value={newVideoData.videoUrl || ''}
                onChange={(url) => setNewVideoData({ ...newVideoData, videoUrl: url })}
                folder="playtime/reels"
                resourceType="video"
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <CloudinaryMediaUpload
                  label="Poster Image"
                  value={newVideoData.poster || ''}
                  onChange={(url) => setNewVideoData({ ...newVideoData, poster: url })}
                  folder="playtime/reels"
                  resourceType="image"
                />
                <CloudinaryMediaUpload
                  label="Avatar Photo"
                  value={newVideoData.avatar || ''}
                  onChange={(url) => setNewVideoData({ ...newVideoData, avatar: url })}
                  folder="playtime/creators"
                  resourceType="image"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Creator Quote / Review</label>
                <textarea
                  rows={2}
                  required
                  placeholder="What did the creator say about the product?"
                  value={newVideoData.quote || ''}
                  onChange={(e) => setNewVideoData({ ...newVideoData, quote: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Views</label>
                  <input
                    type="text"
                    placeholder="120K"
                    value={newVideoData.views || ''}
                    onChange={(e) => setNewVideoData({ ...newVideoData, views: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Likes</label>
                  <input
                    type="text"
                    placeholder="14.2K"
                    value={newVideoData.likes || ''}
                    onChange={(e) => setNewVideoData({ ...newVideoData, likes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stars (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={newVideoData.rating || 5}
                    onChange={(e) => setNewVideoData({ ...newVideoData, rating: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <p className="text-[11px] font-black uppercase text-slate-500">Linked Product</p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Product Title"
                    value={newVideoData.productName || ''}
                    onChange={(e) => setNewVideoData({ ...newVideoData, productName: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Product Slug ID (e.g. pt-extend-spray)"
                    value={newVideoData.productId || ''}
                    onChange={(e) => setNewVideoData({ ...newVideoData, productId: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Discount Price (₹)"
                    value={newVideoData.productPrice || 499}
                    onChange={(e) => setNewVideoData({ ...newVideoData, productPrice: Number(e.target.value) })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Original Price (₹)"
                    value={newVideoData.productOriginalPrice || 699}
                    onChange={(e) => setNewVideoData({ ...newVideoData, productOriginalPrice: Number(e.target.value) })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newVideoData.isPublished !== false}
                    onChange={(e) => setNewVideoData({ ...newVideoData, isPublished: e.target.checked })}
                    className="rounded text-rose-600 w-4 h-4"
                  />
                  <span>Publish to Storefront Immediately</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddVideoModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#050505] to-rose-600 text-white text-xs font-black uppercase shadow-md cursor-pointer"
                  >
                    Add Reel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT VIDEO REEL MODAL */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-black text-[#050505] mb-4">Edit Video Reel #{editingVideo.id}</h3>

            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Creator Name</label>
                  <input
                    type="text"
                    value={editingVideo.creatorName}
                    onChange={(e) => setEditingVideo({ ...editingVideo, creatorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Creator Handle</label>
                  <input
                    type="text"
                    value={editingVideo.creatorHandle}
                    onChange={(e) => setEditingVideo({ ...editingVideo, creatorHandle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <CloudinaryMediaUpload
                label="Video MP4 / Reel URL"
                value={editingVideo.videoUrl}
                onChange={(url) => setEditingVideo({ ...editingVideo, videoUrl: url })}
                folder="playtime/reels"
                resourceType="video"
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <CloudinaryMediaUpload
                  label="Poster Image"
                  value={editingVideo.poster || ''}
                  onChange={(url) => setEditingVideo({ ...editingVideo, poster: url })}
                  folder="playtime/reels"
                  resourceType="image"
                />
                <CloudinaryMediaUpload
                  label="Avatar Photo"
                  value={editingVideo.avatar || ''}
                  onChange={(url) => setEditingVideo({ ...editingVideo, avatar: url })}
                  folder="playtime/creators"
                  resourceType="image"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Creator Quote / Review</label>
                <textarea
                  rows={2}
                  value={editingVideo.quote}
                  onChange={(e) => setEditingVideo({ ...editingVideo, quote: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Views</label>
                  <input
                    type="text"
                    value={editingVideo.views}
                    onChange={(e) => setEditingVideo({ ...editingVideo, views: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Likes</label>
                  <input
                    type="text"
                    value={editingVideo.likes}
                    onChange={(e) => setEditingVideo({ ...editingVideo, likes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingVideo.isPublished}
                    onChange={(e) => setEditingVideo({ ...editingVideo, isPublished: e.target.checked })}
                    className="rounded text-rose-600 w-4 h-4"
                  />
                  <span>Published to Storefront</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingVideo(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveVideo(editingVideo)}
                    className="px-5 py-2 rounded-xl bg-[#050505] text-white text-xs font-black uppercase shadow-md cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

