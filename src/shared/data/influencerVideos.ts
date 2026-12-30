export interface InfluencerVideo {
  id: string;
  creatorName: string;
  creatorHandle: string;
  creatorRole: string;
  avatar: string;
  videoUrl: string;
  poster: string;
  views: string;
  likes: string;
  duration: string;
  quote: string;
  rating: number;
  productId: 'pt-extend-spray' | 'pt-shilajit-gold' | 'pt-rose-stimulator';
  productName: string;
  productPrice: number;
  productOriginalPrice: number;
  productImage: string;
}

export const INFLUENCER_VIDEOS: InfluencerVideo[] = [
  {
    id: 'reel-1',
    creatorName: 'Dr. Aarav Mehta',
    creatorHandle: '@dr.aarav_wellness',
    creatorRole: 'Men’s Health & Wellness Creator',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451367/raftaar/images/wbgmkzztofvlkgtu2gv0.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451358/raftaar/videos/ad3v3eelx7kyx7jrxtqo.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451368/raftaar/images/ah4wqztrjmdjsbl06rud.jpg',
    views: '640K',
    likes: '48.2K',
    duration: '0:34',
    quote: 'The 10-minute micro-absorption on Extend is unmatched. Zero transfer to your partner and zero numbness.',
    rating: 5,
    productId: 'pt-extend-spray',
    productName: 'Extend Long Last Delay Spray',
    productPrice: 499,
    productOriginalPrice: 699,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451369/raftaar/images/mz6ztaxypz349sn6wezf.jpg',
  },
  {
    id: 'reel-2',
    creatorName: 'Priya & Rohan S.',
    creatorHandle: '@couples_unscripted',
    creatorRole: 'Relationship & Lifestyle Creators',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451369/raftaar/images/uozb46ze4tn7d1ypa95z.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451359/raftaar/videos/dne9kpzjhe2isaa3hm9w.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451370/raftaar/images/ccyy5yblodv0p4pisdsm.jpg',
    views: '920K',
    likes: '82.4K',
    duration: '0:42',
    quote: 'The purity of this Himalayan Shilajit is incredible. Dissolves cleanly with 24K gold dust and zero metallic bitterness.',
    rating: 5,
    productId: 'pt-shilajit-gold',
    productName: 'Pure Himalayan Shilajit Gold Resin',
    productPrice: 999,
    productOriginalPrice: 1499,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451371/raftaar/images/ta2rd6b3q4k9cqgpzl3p.jpg',
  },
  {
    id: 'reel-3',
    creatorName: 'Karan V.',
    creatorHandle: '@karanv_fit',
    creatorRole: 'Fitness & Men’s Coach',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451372/raftaar/images/cilmslqz52bfzkbqfubb.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451361/raftaar/videos/dpe6rbgj0ne0dgrx9cbn.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451372/raftaar/images/qwcv9xuyirlnq5jjn94v.jpg',
    views: '480K',
    likes: '34.9K',
    duration: '0:28',
    quote: 'Pocket-sized aluminum canister that lasts for months. Game-changing endurance and supreme confidence.',
    rating: 5,
    productId: 'pt-extend-spray',
    productName: 'Extend Long Last Delay Spray',
    productPrice: 499,
    productOriginalPrice: 699,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451369/raftaar/images/mz6ztaxypz349sn6wezf.jpg',
  },
  {
    id: 'reel-4',
    creatorName: 'Ananya Sen',
    creatorHandle: '@ananya_unfiltered',
    creatorRole: 'Intimacy & Wellness Educator',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451373/raftaar/images/msnd7ed39o9wvzbm4lgo.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451358/raftaar/videos/ad3v3eelx7kyx7jrxtqo.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451374/raftaar/images/q0gpqeyb7jttv2nqfgxe.jpg',
    views: '1.4M',
    likes: '112.5K',
    duration: '0:45',
    quote: 'Certified by Ministry of AYUSH and third-party tested. 2 weeks into taking this Shilajit and my energy is on another level.',
    rating: 5,
    productId: 'pt-shilajit-gold',
    productName: 'Pure Himalayan Shilajit Gold Resin',
    productPrice: 999,
    productOriginalPrice: 1499,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451371/raftaar/images/ta2rd6b3q4k9cqgpzl3p.jpg',
  },
  {
    id: 'reel-5',
    creatorName: 'Dev & Meera',
    creatorHandle: '@twototango_vlogs',
    creatorRole: 'Lifestyle & Travel Couple',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451375/raftaar/images/alhzxezpybmyvnzoomlp.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451359/raftaar/videos/dne9kpzjhe2isaa3hm9w.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451375/raftaar/images/sp4kqcmpfjxodwjuufbl.jpg',
    views: '790K',
    likes: '62.3K',
    duration: '0:38',
    quote: 'Our honest review after 3 weeks of using Raftaar. Completely revolutionized our bedroom timing.',
    rating: 5,
    productId: 'pt-extend-spray',
    productName: 'Extend Long Last Delay Spray',
    productPrice: 499,
    productOriginalPrice: 699,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451369/raftaar/images/mz6ztaxypz349sn6wezf.jpg',
  },
  {
    id: 'reel-6',
    creatorName: 'Rhea Kapoor',
    creatorHandle: '@rhea_glowdiaries',
    creatorRole: 'Beauty & Luxury Lifestyle',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451376/raftaar/images/epijvtjha1yaf7klegit.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451361/raftaar/videos/dpe6rbgj0ne0dgrx9cbn.mp4',
    poster: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451377/raftaar/images/pm9ds05macpev7gvhoem.jpg',
    views: '580K',
    likes: '44.1K',
    duration: '0:31',
    quote: 'Whisper quiet with magnetic USB charging. Elevated personal luxury self-care in a gorgeous petal design.',
    rating: 5,
    productId: 'pt-rose-stimulator',
    productName: 'Rose Pleasure Stimulator',
    productPrice: 1499,
    productOriginalPrice: 2499,
    productImage: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451377/raftaar/images/sy2idpcbxzqfq8sd1npj.jpg',
  },
];
