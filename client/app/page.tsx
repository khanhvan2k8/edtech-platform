"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import toast from 'react-hot-toast';
import {
  CheckCircle, Zap, ShoppingCart, PlayCircle,
  FileText, LogOut, Wallet,
  BookOpen, ArrowRight, Sparkles, ShoppingBag
} from 'lucide-react';
import Snowfall from 'react-snowfall';

/* ────────────────────────────────────────────────────────── */
/*  Types                                                      */
/* ────────────────────────────────────────────────────────── */
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  desc: string;
  deepLink?: string;
  thumbnail?: string;
}

/* ────────────────────────────────────────────────────────── */
/*  Constants                                                  */
/* ────────────────────────────────────────────────────────── */
const CATEGORIES = [
  { id: 'THPT', name: 'Ôn thi THPT (2k8)', emoji: '📚', color: 'blue' },
  { id: 'TSA', name: 'Tư duy (TSA)', emoji: '🧠', color: 'purple' },
  { id: 'HSA', name: 'Năng lực (HSA)', emoji: '🔥', color: 'red' },
  { id: 'CASIO', name: 'CASIO', emoji: '🔢', color: 'green' },
];

const CATEGORY_STYLES: Record<string, { thumb: string; badge: string; glow: string }> = {
  THPT: { thumb: 'thumb-thpt', badge: 'bg-blue-600/20 text-blue-300 border-blue-500/20', glow: 'shadow-blue-900/20' },
  TSA: { thumb: 'thumb-tsa', badge: 'bg-purple-600/20 text-purple-300 border-purple-500/20', glow: 'shadow-purple-900/20' },
  HSA: { thumb: 'thumb-hsa', badge: 'bg-red-600/20 text-red-300 border-red-500/20', glow: 'shadow-red-900/20' },
  CASIO: { thumb: 'thumb-casio', badge: 'bg-green-600/20 text-green-300 border-green-500/20', glow: 'shadow-green-900/20' },
};

const FREE_MATERIALS = [
  { title: 'Ebook Trọng Tâm Hóa 12', desc: 'Tài liệu ôn thi Hóa Học 12 mới nhất.', link: 'https://www.nganhangdethi.org/2025/12/ebook-trong-tam-hoa-hoc-12.html', badge: 'Miễn phí', badgeClass: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/20' },
  { title: 'Sách Ôn ĐGNL Có Lời Giải', desc: 'Bộ sách ôn thi Đánh Giá Năng Lực chi tiết.', link: 'https://www.nganhangdethi.org/2026/01/sach-on-gnl-co-loi-giai.html', badge: 'Hot 🔥', badgeClass: 'bg-red-500/20 text-red-300 border border-red-500/20' },
  { title: 'Bộ 12 Đề Thi Thử ĐGNL', desc: 'Đề thi thử ĐGNL TP.HCM APT 2025 form mới.', link: 'https://www.nganhangdethi.org/2025/12/bo-12-e-thi-thu-gnl-tphcm-apt-2025-form.html', badge: 'Mới', badgeClass: 'bg-blue-500/20 text-blue-300 border border-blue-500/20' },
];

/* ────────────────────────────────────────────────────────── */
/*  Helper: map category                                       */
/* ────────────────────────────────────────────────────────── */
const mapCategory = (dbCat: string): string => {
  const c = dbCat.toUpperCase();
  if (c === 'TSA' || c.includes('TSA') || c.includes('TƯ DUY')) return 'TSA';
  if (c === 'HSA' || c.includes('HSA') || c.includes('ĐGNL') || c.includes('NĂNG LỰC')) return 'HSA';
  if (c === 'CASIO' || c.includes('CASIO')) return 'CASIO';
  return 'THPT';
};

/* ────────────────────────────────────────────────────────── */
/*  Pricing helper                                             */
/* ────────────────────────────────────────────────────────── */
const getCartDetails = (cart: string[], products: Product[]) => {
  const cartProducts = products.filter(p => cart.includes(p.id));
  const specialItems = cartProducts.filter(p => p.price >= 100000);
  const stdItems = cartProducts.filter(p => p.price < 100000);

  let stdTotal = 0;
  const n = stdItems.length;
  if (n === 1) stdTotal = 39000;
  else if (n === 2) stdTotal = 59000;
  else if (n === 3) stdTotal = 99000;
  else if (n === 4) stdTotal = 139000;
  else if (n >= 5) stdTotal = n * 30000;
  const isStdCombo = stdTotal >= 199000;
  if (isStdCombo) stdTotal = 199000;

  let specialTotal = specialItems.length * 129000;
  const isSpecialCombo = specialItems.length >= 3;
  if (isSpecialCombo) specialTotal = 259000;

  return { total: stdTotal + specialTotal, stdTotal, specialTotal, isStdCombo, isSpecialCombo };
};

/* ────────────────────────────────────────────────────────── */
/*  Main Component                                             */
/* ────────────────────────────────────────────────────────── */
export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('THPT');
  const [cart, setCart] = useState<string[]>([]);
  const [purchased, setPurchased] = useState<string[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [snowCount, setSnowCount] = useState(0);

  /* ── Fetch data ── */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateSnow = () => {
      setSnowCount(mq.matches ? 0 : window.innerWidth < 768 ? 30 : 90);
    };
    updateSnow();
    mq.addEventListener('change', updateSnow);
    window.addEventListener('resize', updateSnow);

    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get('/courses');
        const mapped = res.data
          .filter((c: any) => !c.parentId)
          .map((c: any) => {
            const category = mapCategory(c.category);
            const isSpecial = category === 'HSA' || category === 'TSA';
            return {
              id: c.id,
              name: c.title?.trim() || 'Khóa học',
              price: isSpecial ? 129000 : 39000,
              category,
              desc: c.description || c.title || '',
              deepLink: c.contentUrl,
              thumbnail: c.thumbnail,
            };
          });
        setProducts(mapped);

        if (storedUser && localStorage.getItem('token')) {
          try {
            const enrollRes = await api.get('/courses/my/enrollments');
            setPurchased(enrollRes.data.map((e: any) => e.courseId));
          } catch { /* not logged in */ }
        }
      } catch {
        toast.error('Không thể tải khóa học. Vui lòng thử lại!');
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    return () => {
      mq.removeEventListener('change', updateSnow);
      window.removeEventListener('resize', updateSnow);
    };
  }, []);

  /* ── Persist cart ── */
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  /* ── Helpers ── */
  const details = getCartDetails(cart, products);
  const isPurchased = (id: string) => purchased.includes(id);
  const inCart = (id: string) => cart.includes(id);
  const filteredProds = products.filter(p => p.category === activeCategory);

  const toggleCart = (id: string) => {
    setCart(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.reload();
  };

  const handleCheckout = () => {
    if (!cart.length) return;
    if (!user) {
      toast.error('Vui lòng đăng nhập để thanh toán!');
      window.location.href = `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    setShowCheckout(true);
  };

  const handleConfirmPayment = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const finalIds = new Set(cart);
      if (details.isSpecialCombo) products.filter(p => p.price >= 100000).forEach(p => finalIds.add(p.id));
      if (details.isStdCombo) products.filter(p => p.price < 100000).forEach(p => finalIds.add(p.id));

      const res = await api.post('/orders/create', { courseIds: Array.from(finalIds) });
      const order = res.data.order;
      toast.success('Đang chuyển đến trang thanh toán...');
      setShowCheckout(false);
      window.location.href = `/payment/${order.id}`;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể tạo đơn hàng. Thử lại nhé!');
      setIsProcessing(false);
    }
  };

  /* ── My purchased products ── */
  const myProducts = purchased.map(id => products.find(p => p.id === id)).filter(Boolean) as Product[];

  /* ────────────────────────────────────────────────────────── */
  /*  Render                                                    */
  /* ────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen pt-16 lg:pl-64 bg-[#050505] text-gray-100 overflow-x-hidden relative">

      {/* Snow */}
      <Snowfall snowflakeCount={snowCount} style={{ position: 'fixed', width: '100vw', height: '100vh', zIndex: 0, top: 0, left: 0, pointerEvents: 'none' }} />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#1e3a5f] text-white py-14 px-6 lg:rounded-bl-[3rem] shadow-2xl">
        {/* Blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-8 left-12 w-40 h-40 bg-blue-600 rounded-full filter blur-[80px] opacity-20 animate-blob" />
          <div className="absolute top-8 right-12 w-40 h-40 bg-violet-600 rounded-full filter blur-[80px] opacity-20 animate-blob animation-delay-2000" />
          <div className="absolute -bottom-10 left-1/3 w-40 h-40 bg-cyan-500 rounded-full filter blur-[80px] opacity-15 animate-blob animation-delay-4000" />
        </div>

        <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 space-y-5">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest animate-fade-in-up">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Nền Tảng Giáo Dục Trực Tuyến
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight animate-fade-in-up animation-delay-100">
              EduZone{' '}
              <span className="gradient-text">Premium</span>
            </h1>

            <p className="text-blue-100/80 text-base md:text-lg font-medium max-w-lg leading-relaxed animate-fade-in-up animation-delay-200">
              Kho tài liệu & khóa học chất lượng cao. Ôn thi THPTQG, TSA, HSA và kỹ năng mềm.
            </p>

            {/* CTA */}
            <div className="flex flex-wrap gap-3 pt-1 animate-fade-in-up animation-delay-300">
              {!user ? (
                <Link href="/login">
                  <button className="bg-white text-blue-900 hover:bg-blue-50 px-7 py-3 rounded-xl font-black text-sm transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 flex items-center gap-2">
                    <Zap size={16} className="fill-blue-600 text-blue-600" />
                    Tham Gia Ngay
                  </button>
                </Link>
              ) : (
                <div className="flex items-center gap-3 glass p-2 pl-4 rounded-xl">
                  <div>
                    <div className="text-xs text-blue-300 font-medium">Xin chào,</div>
                    <div className="font-black text-white">{user.name}</div>
                  </div>
                  <button onClick={handleLogout} title="Đăng xuất" className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors">
                    <LogOut size={16} className="text-white" />
                  </button>
                </div>
              )}
              <a href="#shop" className="border border-white/20 glass hover:bg-white/10 px-7 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
                <ShoppingBag size={16} />
                Khám phá khóa học
              </a>
            </div>
          </div>

          {/* Decorative card */}
          <div className="hidden md:block animate-float">
            <div className="relative glass p-6 rounded-2xl shadow-2xl w-56 rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
                  <Sparkles size={18} className="text-white" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Đã mở khóa</div>
                  <div className="font-black text-white text-sm">42 khóa học</div>
                </div>
              </div>
              <div className="space-y-2">
                {['THPT • 29 khóa', 'HSA • 8 khóa', 'TSA • 4 khóa'].map(t => (
                  <div key={t} className="flex items-center gap-2 text-xs text-gray-300">
                    <CheckCircle size={12} className="text-green-400 shrink-0" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── MAIN ── */}
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-14 relative z-10">

        {/* ─── 1. MY COURSES ─── */}
        {user && (
          <section className="animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-500/10 rounded-xl">
                <CheckCircle size={22} className="text-green-400" />
              </div>
              <h2 className="text-xl font-black text-white uppercase tracking-wide">Khóa Học Của Tôi</h2>
              {myProducts.length > 0 && (
                <span className="ml-auto text-xs font-bold text-gray-500">{myProducts.length} khóa học</span>
              )}
            </div>

            {loading ? (
              /* Skeleton */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map(i => (
                  <div key={i} className="ui-card p-5 space-y-3">
                    <div className="skeleton h-4 w-2/3" />
                    <div className="skeleton h-3 w-full" />
                    <div className="skeleton h-10 w-full mt-4" />
                  </div>
                ))}
              </div>
            ) : myProducts.length === 0 ? (
              /* Empty state */
              <div className="ui-card p-10 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen size={30} className="text-gray-500" />
                </div>
                <h3 className="font-black text-white text-lg mb-2">Chưa có khóa học nào</h3>
                <p className="text-gray-500 text-sm mb-6">Khám phá cửa hàng và sở hữu khóa học đầu tiên của bạn!</p>
                <a href="#shop" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2.5 rounded-xl transition-all text-sm">
                  Mua ngay <ArrowRight size={15} />
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {myProducts.map(product => {
                  const style = CATEGORY_STYLES[product.category] ?? CATEGORY_STYLES.THPT;
                  return (
                    <div key={product.id} className="ui-card overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                      {/* Thumb */}
                      <div className={`h-28 ${style.thumb} flex items-center justify-center text-4xl relative overflow-hidden`}>
                        <div className="absolute inset-0 bg-black/20" />
                        <span className="relative z-10 drop-shadow-lg">
                          {product.category === 'CASIO' ? '🔢' : product.category === 'HSA' ? '🏆' : product.category === 'TSA' ? '🧠' : '📚'}
                        </span>
                        <div className="absolute top-3 right-3">
                          <span className="text-[10px] font-black bg-green-500/20 text-green-300 border border-green-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle size={9} /> Đã sở hữu
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <span className={`inline-block text-[10px] font-black px-2 py-0.5 rounded-full border mb-2 ${style.badge}`}>
                          {product.category}
                        </span>
                        <h3 className="font-black text-white text-base leading-snug mb-1 line-clamp-2">{product.name}</h3>
                        <a
                          href={product.deepLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-green-600 hover:bg-green-500 text-white font-bold text-sm rounded-xl transition-all`}
                        >
                          <PlayCircle size={16} /> Vào Học Ngay
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ─── 2. FREE MATERIALS ─── */}
        <section className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-7 w-1 bg-yellow-400 rounded-full" />
            <h2 className="text-xl font-black text-white uppercase tracking-wide">Tài Liệu Miễn Phí</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FREE_MATERIALS.map((item) => (
              <a key={item.title} href={item.link} target="_blank" rel="noopener noreferrer" className="group ui-card p-5 flex flex-col hover:-translate-y-1 transition-all duration-300 hover:border-white/20">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2.5 bg-white/5 rounded-xl group-hover:bg-yellow-500/10 transition-colors">
                    <FileText size={18} className="text-gray-400 group-hover:text-yellow-400 transition-colors" />
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${item.badgeClass}`}>{item.badge}</span>
                </div>
                <h3 className="font-black text-white mb-2 group-hover:text-yellow-300 transition-colors line-clamp-2">{item.title}</h3>
                <p className="text-gray-500 text-xs flex-grow line-clamp-2">{item.desc}</p>
                <div className="flex items-center gap-1 text-yellow-400/80 text-xs font-bold mt-4">
                  Xem tài liệu <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ─── 3. SHOP ─── */}
        <section id="shop" className="ui-card p-6 md:p-8 relative overflow-hidden animate-fade-in-up">
          {/* Background grid */}
          <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] pointer-events-none" />

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8 relative z-10">
            <div>
              <h2 className="text-3xl font-black text-white mb-1">Cửa Hàng Khóa Học</h2>
              <p className="text-gray-500 text-sm">Chọn khóa học phù hợp · Click để thêm vào giỏ</p>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 p-1 bg-black/40 border border-white/10 rounded-2xl overflow-x-auto scrollbar-hide shrink-0">
              {CATEGORIES.map(cat => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${isActive
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Course Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white/3 border border-white/5 rounded-2xl overflow-hidden" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="skeleton h-32 w-full rounded-none" />
                  <div className="p-5 space-y-3">
                    <div className="skeleton h-4 w-2/3" />
                    <div className="skeleton h-3 w-full" />
                    <div className="skeleton h-3 w-3/4" />
                    <div className="skeleton h-8 w-1/2 mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProds.length === 0 ? (
            <div className="text-center py-16 text-gray-600 relative z-10">
              <div className="text-5xl mb-4">🔍</div>
              <p className="font-bold">Không có khóa học trong danh mục này.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10">
              {filteredProds.map((product, idx) => {
                const purchased_ = isPurchased(product.id);
                const inCart_ = inCart(product.id);
                const style = CATEGORY_STYLES[product.category] ?? CATEGORY_STYLES.THPT;
                const emoji = product.category === 'CASIO' ? '🔢' : product.category === 'HSA' ? '🏆' : product.category === 'TSA' ? '🧠' : '📚';

                return (
                  <div
                    key={product.id}
                    onClick={() => !purchased_ && toggleCart(product.id)}
                    className={`
                      group relative rounded-2xl border overflow-hidden transition-all duration-300 cursor-pointer
                      animate-fade-in-up
                      ${purchased_
                        ? 'opacity-60 cursor-default border-white/5 bg-white/2'
                        : inCart_
                          ? 'border-blue-500 bg-blue-900/20 shadow-[0_0_24px_rgba(59,130,246,0.25)] scale-[1.02]'
                          : 'border-white/7 bg-white/3 hover:border-white/15 hover:bg-white/6 hover:-translate-y-1 hover:shadow-xl'
                      }
                    `}
                    style={{ animationDelay: `${idx * 0.04}s` }}
                  >
                    {/* Thumbnail */}
                    <div className={`h-28 ${style.thumb} relative overflow-hidden flex items-center justify-center`}>
                      <div className="absolute inset-0 bg-black/25" />
                      <span className="text-4xl relative z-10 drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
                        {emoji}
                      </span>
                      {/* Status badges */}
                      <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
                        {purchased_ && (
                          <span className="text-[10px] font-black bg-green-500/25 text-green-300 border border-green-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle size={8} /> Đã sở hữu
                          </span>
                        )}
                        {inCart_ && !purchased_ && (
                          <span className="text-[10px] font-black bg-blue-500/25 text-blue-200 border border-blue-400/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle size={8} /> Đã chọn
                          </span>
                        )}
                      </div>
                      {/* Category chip */}
                      <span className={`absolute bottom-3 left-3 text-[10px] font-black px-2 py-0.5 rounded-full border ${style.badge}`}>
                        {product.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <h3 className={`font-black text-base leading-snug mb-1.5 line-clamp-2 transition-colors ${inCart_ ? 'text-blue-300' : 'text-white group-hover:text-white'}`}>
                        {product.name}
                      </h3>
                      <p className="text-gray-600 text-xs line-clamp-1 mb-4">{product.desc}</p>

                      <div className="flex items-center justify-between">
                        <div className="font-black text-xl text-white font-mono">
                          {purchased_ ? (
                            <span className="text-green-400 text-sm">Đã sở hữu</span>
                          ) : (
                            <>{product.price.toLocaleString()}<span className="text-sm ml-0.5">đ</span></>
                          )}
                        </div>
                        {!purchased_ && (
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg font-light transition-all duration-300 ${inCart_ ? 'bg-blue-600 text-white rotate-0' : 'bg-white/8 text-gray-400 group-hover:bg-white/15 group-hover:text-white'
                            }`}>
                            {inCart_ ? <CheckCircle size={16} /> : '+'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ── FLOATING CHECKOUT ── */}
      {!showCheckout && cart.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
          <button
            onClick={handleCheckout}
            className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white pl-5 pr-7 py-4 rounded-2xl font-black shadow-[0_0_30px_rgba(99,102,241,0.5)] flex items-center gap-4 hover:scale-105 transition-all group border border-white/10"
          >
            <div className="bg-white/20 p-2 rounded-xl group-hover:rotate-6 transition-transform">
              <ShoppingCart size={18} />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-black uppercase tracking-wider opacity-70">{cart.length} khóa · Thanh toán</div>
              <div className="text-lg leading-none">{details.total.toLocaleString()}đ</div>
            </div>
          </button>
        </div>
      )}

      {/* ── CHECKOUT MODAL ── */}
      {showCheckout && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-[#0d0d14] border border-white/10 rounded-3xl p-7 w-full max-w-md shadow-2xl animate-fade-in-up relative overflow-hidden">
            {/* Top accent */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500" />

            <h3 className="text-xl font-black text-white mb-5 flex items-center gap-3">
              <Wallet size={20} className="text-blue-400" /> Xác nhận thanh toán
            </h3>

            {/* Cart items */}
            <div className="space-y-2 mb-5 bg-white/4 p-4 rounded-2xl border border-white/6">
              {cart.map(id => {
                const p = products.find(x => x.id === id);
                if (!p) return null;
                const isSpecial = p.category === 'HSA' || p.category === 'TSA';
                return (
                  <div key={id} className="flex justify-between items-center border-b border-white/8 pb-2 last:border-0 last:pb-0">
                    <span className="text-gray-300 text-sm line-clamp-1 flex-1 pr-3">{p.name}</span>
                    <span className="text-gray-500 text-xs font-mono whitespace-nowrap">{isSpecial ? '129.000đ' : '39.000đ'}</span>
                  </div>
                );
              })}

              <div className="flex justify-between items-center pt-3 border-t border-white/10 mt-1">
                <span className="font-black text-white text-sm">Tổng cộng</span>
                <div className="text-right">
                  <div className="font-black text-xl text-blue-400">{details.total.toLocaleString()}đ</div>
                  {details.isSpecialCombo && (
                    <div className="text-[10px] text-green-400 font-bold animate-pulse">✓ Combo ĐGNL 259k</div>
                  )}
                  {details.isStdCombo && (
                    <div className="text-[10px] text-orange-400 font-bold animate-pulse">✓ Combo THPT 199k</div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowCheckout(false)}
                disabled={isProcessing}
                className="py-3 font-bold text-gray-400 hover:bg-white/5 hover:text-white rounded-xl disabled:opacity-50 transition-colors text-sm"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmPayment}
                disabled={isProcessing}
                className="py-3 font-black text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 rounded-xl shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all text-sm"
              >
                {isProcessing ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Đang xử lý...</>
                ) : 'Thanh toán ngay →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/8 mt-20 py-10 text-center text-gray-600 text-sm">
        <div className="font-black text-white text-lg mb-1 tracking-widest">EDUZONE</div>
        <p>© 2026 EduZone. All rights reserved.</p>
      </footer>
    </div>
  );
}
