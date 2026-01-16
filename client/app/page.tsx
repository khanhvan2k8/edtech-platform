"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { ArrowRight, CheckCircle, Clock, Star, Zap, ShoppingCart, Lock, PlayCircle, FileText, ExternalLink, LogOut, TrendingUp, Users, Award, Wallet } from 'lucide-react';
import Snowfall from 'react-snowfall';

interface Course {
  id: string;
  title: string;
  price: number;
  category: string;
  thumbnail: string;
}

interface Product extends Course {
  name: string;
  desc: string;
  deepLink?: string;
}

const CATEGORIES = [
  { id: 'THPT', name: 'Ôn thi THPT (2k8)' },
  { id: 'TSA', name: 'Đánh giá Tư duy (TSA)' },
  { id: 'HSA', name: 'Đánh giá Năng lực (HSA)' },
  { id: 'CASIO', name: 'Thủ thuật CASIO' },
];

const mapCategory = (dbCat: string) => {
  const c = dbCat.toUpperCase();
  // 1. Backend đã sync chuẩn (THPT, TSA, HSA, OTHER), nhưng map thêm cho chắc
  if (c === 'TSA' || c.includes('TSA') || c.includes('TƯ DUY')) return 'TSA';
  if (c === 'HSA' || c.includes('HSA') || c.includes('ĐGNL') || c.includes('NĂNG LỰC')) return 'HSA';
  if (c === 'CASIO' || c.includes('CASIO')) return 'CASIO';
  if (c === 'THPT' || c.includes('TOÁN') || c.includes('LÝ') || c.includes('2K8')) return 'THPT';

  // Default fallback
  return 'THPT';
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('THPT');
  const [cart, setCart] = useState<string[]>([]);
  const [purchasedPackages, setPurchasedPackages] = useState<string[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch User (Local)
        const storedUser = localStorage.getItem('user');
        if (storedUser) setUser(JSON.parse(storedUser));

        // 2. Fetch Courses from API
        const res = await api.get('/courses');

        // 3. Map to "Product" format matching the old UI
        const mappedProducts = res.data
          .filter((c: any) => !c.parentId) // Only Main Courses
          .map((c: any) => {
            const category = mapCategory(c.category);
            const isSpecial = category === 'HSA' || category === 'TSA';
            const price = isSpecial ? 129000 : 39000;
            return {
              id: c.id,
              name: c.title,
              // PRICING LOGIC: Standard 39k, Special 129k
              price: price,
              category: category,
              desc: c.description || c.title,
              deepLink: c.contentUrl,
              thumbnail: c.thumbnail
            };
          });

        setProducts(mappedProducts);

        // 4. Fetch User Enrollments to mark "Purchased"
        if (storedUser) {
          const token = localStorage.getItem('token');
          if (token) {
            try {
              const enrollRes = await api.get('/courses/my/enrollments');
              const enrolledIds = enrollRes.data.map((e: any) => e.courseId);
              setPurchasedPackages(enrolledIds);
            } catch (e) { console.error("Enroll fetch error", e); }
          }
        }

      } catch (err) {
        console.error(err);
        toast.error("Không thể tải danh sách khóa học");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Shared Pricing Logic
  const getCartDetails = () => {
    const cartProducts = products.filter(p => cart.includes(p.id));
    const specialCartItems = cartProducts.filter(p => p.price >= 100000);
    const standardCartItems = cartProducts.filter(p => p.price < 100000);

    // 1. Standard Pricing (THPT)
    let stdTotal = 0;
    const countStd = standardCartItems.length;
    if (countStd === 1) stdTotal = 39000;
    else if (countStd === 2) stdTotal = 59000;
    else if (countStd === 3) stdTotal = 99000;
    else if (countStd === 4) stdTotal = 139000;
    else if (countStd >= 5) stdTotal = countStd * 30000;

    // CAP STANDARD AT 199k (Combo THPT)
    const isStdCombo = stdTotal >= 199000;
    if (isStdCombo) stdTotal = 199000;

    // 2. Special Pricing (DGNL)
    let specialTotal = 0;
    const countSpecial = specialCartItems.length;
    if (countSpecial > 0) {
      specialTotal = countSpecial * 129000;
    }
    const isSpecialCombo = specialTotal >= 259000 || (countSpecial >= 3);
    if (isSpecialCombo) specialTotal = 259000;

    return {
      total: stdTotal + specialTotal,
      stdTotal,
      specialTotal,
      isStdCombo,
      isSpecialCombo
    };
  };

  const calculateTotal = () => getCartDetails().total;

  const toggleCart = (id: string) => {
    if (cart.includes(id)) {
      setCart(cart.filter(item => item !== id));
    } else {
      setCart([...cart, id]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.reload();
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Check if user is logged in
    if (!user) {
      toast.error('Vui lòng đăng nhập để thanh toán!');
      // Redirect to login with callbackUrl to return here
      window.location.href = `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
      return;
    }

    setShowCheckout(true);
  };

  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirmPayment = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const details = getCartDetails();

      // Determine Final Course IDs to Order
      let finalCourseIds = new Set(cart);

      // If Special Combo, add ALL Special Courses
      if (details.isSpecialCombo) {
        const allSpecial = products.filter(p => p.price >= 100000);
        allSpecial.forEach(p => finalCourseIds.add(p.id));
      }

      // If Standard Combo, add ALL Standard Courses
      if (details.isStdCombo) {
        const allStd = products.filter(p => p.price < 100000);
        allStd.forEach(p => finalCourseIds.add(p.id));
      }

      // Create order in backend
      const res = await api.post('/orders/create', { courseIds: Array.from(finalCourseIds) });
      const order = res.data.order;

      toast.success('Đang chuyển đến trang thanh toán...');
      setShowCheckout(false);

      // Redirect to payment page
      window.location.href = `/payment/${order.id}`;
    } catch (error: any) {
      console.error('Order creation failed:', error);
      toast.error(error.response?.data?.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
      setIsProcessing(false);
    }
  };

  const isPurchased = (id: string) => purchasedPackages.includes(id);

  const filteredProducts = products.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen pt-16 lg:pl-64 bg-[#050505] text-gray-100 selection:bg-blue-500/30 overflow-x-hidden relative">
      <Snowfall
        snowflakeCount={150}
        style={{
          position: 'fixed',
          width: '100vw',
          height: '100vh',
          zIndex: 0, // Lower z-index to stay behind content but visible on bg
          top: 0,
          left: 0
        }}
      />

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-blue-900 to-blue-800 text-white py-16 px-6 lg:rounded-bl-[4rem] shadow-2xl">

        {/* Animated Background Particles */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-10 left-10 w-32 h-32 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-10 right-10 w-32 h-32 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-32 h-32 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-10"></div>
        </div>

        <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-white/10 shadow-lg animate-fade-in-up">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              Nền Tảng Giáo Dục Trực Tuyến
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight animate-fade-in-up animation-delay-100">
              EduZone <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-200">Premium</span>
            </h1>

            <p className="text-blue-100/90 text-lg md:text-xl font-medium max-w-lg leading-relaxed animate-fade-in-up animation-delay-200">
              Kho tài liệu và khóa học chất lượng cao. Ôn thi THPTQG, Tiếng Anh và Kỹ năng mềm.
            </p>

            <div className="flex gap-3 pt-2 animate-fade-in-up animation-delay-300">
              {!user ? (
                <Link href="/login">
                  <button className="bg-white text-blue-900 hover:bg-blue-50 px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-95 flex items-center gap-2">
                    <Zap size={18} className="fill-blue-600 text-blue-600" /> Tham Gia Ngay
                  </button>
                </Link>
              ) : (
                <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-2 pl-4 rounded-xl border border-white/10">
                  <div>
                    <div className="text-xs text-blue-200 font-medium">Xin chào,</div>
                    <div className="font-bold text-white">{user.name}</div>
                  </div>
                  <button onClick={handleLogout} className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors">
                    <LogOut size={18} className="text-white" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Decorative 3D Element Placeholders */}
          <div className="hidden md:block relative animate-float">
            <div className="relative w-64 h-64">
              <div className="absolute inset-0 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-30"></div>
              <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl shadow-2xl skew-y-3 rotate-3 transform transition-transform hover:rotate-0 hover:skew-y-0">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white"><Star fill="white" size={20} /></div>
                  <div>
                    <div className="h-2 w-20 bg-white/50 rounded mb-1"></div>
                    <div className="h-2 w-12 bg-white/30 rounded"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full bg-white/20 rounded"></div>
                  <div className="h-2 w-full bg-white/20 rounded"></div>
                  <div className="h-2 w-3/4 bg-white/20 rounded"></div>
                </div>
                <div className="mt-4 flex gap-2">
                  <div className="h-8 w-8 rounded-full bg-white/20"></div>
                  <div className="h-8 w-8 rounded-full bg-white/20"></div>
                  <div className="h-8 w-8 rounded-full bg-white/20"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto p-6 md:p-10 space-y-12">

        {/* 1. MY COURSES DASHBOARD (Always visible) */}
        <section className="animate-fade-in">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <CheckCircle size={24} />
            </div>
            <h2 className="text-2xl font-black text-gray-800 uppercase">Khóa Học Của Tôi</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchasedPackages.map(id => {
              const product = products.find(p => p.id === id);
              if (!product) return null;
              return (
                <div key={id} className="bg-white p-6 rounded-xl border border-green-200 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded uppercase">Đã sở hữu</span>
                    <ExternalLink size={18} className="text-gray-400 group-hover:text-green-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{product.name}</h3>
                  <p className="text-gray-500 text-sm mb-6">{product.desc}</p>

                  <a
                    href={product.deepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-3 bg-green-600 hover:bg-green-700 text-white text-center font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <PlayCircle size={18} /> Vào Học Ngay
                  </a>
                  <div className="mt-2 text-center text-xs text-gray-400">
                    (Mở liên kết nội dung gốc)
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <div className="h-px bg-gray-200 w-full my-12"></div>


        {/* 2. FREE MATERIALS (Always Visible) */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-8 w-1 bg-yellow-500 rounded-full"></div>
            <h2 className="text-3xl font-black text-white uppercase tracking-wide">Tài Liệu Miễn Phí</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ResourceCard
              title="Ebook Trọng Tâm Hóa 12"
              desc="Tài liệu trọng tâm ôn thi Hóa Học 12 mới nhất."
              link="https://www.nganhangdethi.org/2025/12/ebook-trong-tam-hoa-hoc-12.html"
              isExternal badge="Free" badgeColor="bg-yellow-500"
            />
            <ResourceCard
              title="Sách Ôn ĐGNL Có Lời Giải"
              desc="Bộ sách ôn thi Đánh Giá Năng Lực chi tiết."
              link="https://www.nganhangdethi.org/2026/01/sach-on-gnl-co-loi-giai.html"
              isExternal badge="Hot" badgeColor="bg-red-500"
            />
            <ResourceCard
              title="Bộ 12 Đề Thi Thử ĐGNL"
              desc="Đề thi thử ĐGNL TP.HCM APT 2025 form mới."
              link="https://www.nganhangdethi.org/2025/12/bo-12-e-thi-thu-gnl-tphcm-apt-2025-form.html"
              isExternal badge="New" badgeColor="bg-blue-500"
            />
          </div>
        </section>

        {/* 3. SHOP SECTION (Tabs & Products) */}
        <section className="bg-white/5 p-8 rounded-[32px] border border-white/10 backdrop-blur-xl relative overflow-hidden">
          {/* Background noise texture */}
          <div className="absolute top-0 right-0 w-full h-full bg-[url('/grid.svg')] opacity-5 pointer-events-none"></div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 relative z-10">
            <div>
              <h2 className="text-4xl font-black text-white mb-2">Cửa Hàng Khóa Học</h2>
              <p className="text-gray-400">Chọn khóa học bạn muốn mở khóa.</p>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 p-1.5 bg-black/40 border border-white/10 rounded-xl overflow-x-auto scrollbar-hide">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${activeCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                onClick={() => !isPurchased(product.id) && toggleCart(product.id)}
                className={`
                  relative cursor-pointer p-6 rounded-3xl border transition-all duration-300 group
                  ${isPurchased(product.id)
                    ? 'bg-gray-900/50 border-white/5 opacity-50 cursor-default'
                    : cart.includes(product.id)
                      ? 'bg-blue-900/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] transform scale-[1.02]'
                      : 'bg-[#0f1014] border-white/5 hover:border-white/20 hover:bg-white/5 hover:-translate-y-1 hover:shadow-xl'}
                `}
              >
                {/* Badges */}
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/5 group-hover:scale-110 transition-transform">
                    {product.category === 'CASIO' ? '🔢' : (product.category === 'HSA' || product.category === 'TSA') ? '🔥' : '📚'}
                  </div>
                  {cart.includes(product.id) && !isPurchased(product.id) && (
                    <div className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg shadow-blue-600/40 animate-in zoom-in">
                      <CheckCircle size={12} /> ĐÃ CHỌN
                    </div>
                  )}
                  {isPurchased(product.id) && (
                    <div className="bg-green-600/20 text-green-400 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-green-500/20">
                      <CheckCircle size={12} /> ĐÃ SỞ HỮU
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-white mb-3 leading-snug break-words group-hover:text-blue-400 transition-colors">{product.name}</h3>
                <p className="text-gray-500 text-sm mb-6 line-clamp-2">{product.desc}</p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                  <div className="font-mono text-2xl font-black text-white tracking-tight">
                    {isPurchased(product.id) ? 'Đã sở hữu' : product.price.toLocaleString() + 'đ'}
                  </div>
                  {!isPurchased(product.id) && (
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${cart.includes(product.id) ? 'bg-blue-600 text-white rotate-180' : 'bg-white/10 text-gray-400 group-hover:bg-white/20 group-hover:text-white'}`}>
                      {cart.includes(product.id) ? <CheckCircle size={20} /> : <div className="text-xl font-light">+</div>}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Checkout Modal / Overlay */}
      {showCheckout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-[#111] border border-white/10 rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-fade-in-up relative overflow-hidden">
            {/* Modal Glow */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

            <h3 className="text-2xl font-black text-white mb-6 uppercase flex items-center gap-3">
              <Wallet className="text-blue-500" /> Thanh toán
            </h3>

            <div className="space-y-4 mb-8 bg-white/5 p-4 rounded-2xl border border-white/5">
              {cart.map(id => {
                const product = products.find(p => p.id === id);
                if (!product) return null;
                const isSpecial = product.category === 'HSA' || product.category === 'TSA';
                // Calculate display price context
                // This is just a display label, total logic is separate
                return (
                  <div key={id} className="flex justify-between items-center border-b border-white/10 pb-2 last:border-0 last:pb-0">
                    <span className="font-medium text-gray-300 text-sm line-clamp-1 flex-1 pr-4">{product?.name}</span>
                    <span className="text-gray-500 text-xs whitespace-nowrap font-mono">
                      {isSpecial ? '129.000đ' : '39.000đ'}
                    </span>
                  </div>
                )
              })}
              <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <span className="font-bold text-white">Tổng cộng</span>
                <div className="text-right">
                  <div className="font-black text-2xl text-blue-400">{calculateTotal().toLocaleString()}đ</div>
                  {/* Show Discount Badges */}
                  {products.filter(p => cart.includes(p.id) && (p.category === 'HSA' || p.category === 'TSA')).length >= 3 && (
                    <div className="text-[10px] text-green-400 font-bold uppercase tracking-wider mt-1 animate-pulse">Combo ĐGNL 259k Active!</div>
                  )}
                  {calculateTotal() === 199000 && products.filter(p => cart.includes(p.id) && !(p.category === 'HSA' || p.category === 'TSA')).length >= 5 && (
                    <div className="text-[10px] text-orange-400 font-bold uppercase tracking-wider mt-1 animate-pulse">Combo THPT 199k Active!</div>
                  )}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowCheckout(false)}
                disabled={isProcessing}
                className="py-3 font-bold text-gray-400 hover:bg-white/5 hover:text-white rounded-xl disabled:opacity-50 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmPayment}
                disabled={isProcessing}
                className="py-3 font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg shadow-blue-900/40 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang xử lý...
                  </>
                ) : (
                  'Thanh toán ngay'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Checkout Button */}
      {!showCheckout && cart.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <button
            onClick={handleCheckout}
            className="bg-red-600 hover:bg-red-500 text-white pl-6 pr-8 py-4 rounded-full font-bold shadow-[0_0_30px_rgba(220,38,38,0.5)] flex items-center gap-4 hover:scale-105 transition-all group"
          >
            <div className="bg-white/20 p-2 rounded-full group-hover:rotate-12 transition-transform"><ShoppingCart size={20} /></div>
            <div className="text-left">
              <div className="text-[10px] font-black uppercase tracking-wider opacity-80">Thanh toán</div>
              <div className="text-xl leading-none">{calculateTotal().toLocaleString()}đ</div>
            </div>
          </button>
        </div>
      )}

      {/* Minimal Footer */}
      <footer className="bg-black text-gray-600 py-12 mt-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-xl font-black mb-4 uppercase text-white tracking-widest">EduZone</h3>
          <p className="text-sm mb-8 text-gray-500">© 2026 EduZone. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

// Sub-components

function ResourceCard({ title, desc, link, badge, badgeColor = 'bg-blue-600', isExternal }: any) {
  return (
    <a href={link} target={isExternal ? "_blank" : "_self"} rel={isExternal ? "noopener noreferrer" : ""} className="group block h-full">
      <div className="bg-[#0f1014] p-6 rounded-3xl border border-white/5 hover:border-white/20 hover:bg-white/5 transition-all h-full flex flex-col relative overflow-hidden group-hover:-translate-y-1 hover:shadow-xl">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-white/5 text-gray-400 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
            {isExternal ? <FileText size={20} /> : <Star size={20} />}
          </div>
          {badge && (
            <span className={`${badgeColor} text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-lg`}>
              {badge}
            </span>
          )}
        </div>

        <h3 className="font-bold text-lg text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-2">
          {title}
        </h3>
        <p className="text-gray-500 text-sm mb-4 flex-grow line-clamp-3">
          {desc}
        </p>

        <div className="flex items-center text-blue-500 font-bold text-xs uppercase tracking-wider mt-auto">
          Xem Tài Liệu <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </a>
  );
}
