"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
    Search, ShoppingCart, User,
    Home, BookOpen, GraduationCap, Video,
    FileText, Menu, X, ShoppingBag, Globe, Gift
} from 'lucide-react';

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<{ name: string } | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setTimeout(() => setUser(JSON.parse(userData)), 0);
        }

        // Read initial cart count
        const updateCartCount = () => {
            try {
                const c = JSON.parse(localStorage.getItem('cart') || '[]');
                setCartCount(Array.isArray(c) ? c.length : 0);
            } catch { setCartCount(0); }
        };
        updateCartCount();
        window.addEventListener('storage', updateCartCount);

        // Auto collapse sidebar on mobile
        const handleResize = () => {
            setIsSidebarOpen(window.innerWidth >= 1024);
        };
        handleResize(); // run once initially
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('storage', updateCartCount);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        router.push('/login');
    };

    return (
        <>
            {/* Top Utility Bar */}
            <header className="fixed top-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/10 h-16 flex items-center justify-between px-4 lg:pl-72 shadow-lg transition-all duration-300">

                {/* Mobile Toggle */}
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 text-gray-400 hover:text-white">
                    {isSidebarOpen ? <X /> : <Menu />}
                </button>

                {/* Search Bar */}
                <div className="flex-1 max-w-2xl mx-auto px-4">
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="TÌM KIẾM KHÓA HỌC..."
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold placeholder-gray-500 text-gray-200 transition-all group-hover:bg-white/10"
                        />
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500 group-hover:text-blue-400 transition-colors" />
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center space-x-3">
                    <button className="hidden md:flex items-center bg-green-500/10 hover:bg-green-500 hover:text-white text-green-400 border border-green-500/20 px-4 py-1.5 rounded-lg btn-vintage font-bold text-xs uppercase tracking-wider transition-all">
                        <FileText className="w-4 h-4 mr-2" />
                        Mở Sheet Học
                    </button>

                    <Link href="/#shop" className="relative p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors block">
                        <ShoppingCart className="w-5 h-5" />
                        {cartCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-blue-600 text-white text-[10px] font-black flex items-center justify-center rounded-full shadow-lg shadow-blue-900/50">
                                {cartCount > 9 ? '9+' : cartCount}
                            </span>
                        )}
                    </Link>

                    {user ? (
                        <div className="flex items-center gap-2 cursor-pointer hover:bg-white/10 px-2 py-1 rounded-lg transition-colors" onClick={handleLogout} title="Đăng xuất">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-violet-600 flex items-center justify-center text-white font-black text-xs shadow-lg">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                        </div>
                    ) : (
                        <Link href="/login" className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-white transition-colors">
                            <User className="w-4 h-4" />
                            <span className="hidden sm:inline">Đăng nhập</span>
                        </Link>
                    )}
                </div>
            </header>

            {/* Left Sidebar */}
            <aside className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#050505] border-r border-white/10 shadow-2xl transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Brand Logo */}
                    <div className="h-16 flex items-center px-6 border-b border-white/10 bg-black/50 relative">
                        <Link href="/" className="flex items-center gap-2 group w-full">
                            <div className="p-2 bg-blue-600 text-white rounded-lg shadow-[0_0_15px_rgba(37,99,235,0.5)] group-hover:scale-110 transition-transform">
                                <GraduationCap size={24} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xl font-black tracking-tight leading-none">
                                    <span className="text-white">Edu</span>
                                    <span className="text-blue-500">Zone</span>
                                </span>
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mt-0.5 group-hover:text-blue-400 transition-colors">Learning</span>
                            </div>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2 scrollbar-thin scrollbar-thumb-gray-800">
                        <NavItem href="/" icon={<Home size={20} />} label="TRANG CHỦ" active={pathname === '/'} />
                        <NavItem href="/courses" icon={<ShoppingBag size={20} />} label="CỬA HÀNG" active={pathname.startsWith('/courses')} />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-600 uppercase tracking-widest">Danh mục</p>
                        </div>

                        <NavItem href="/category/2k8" icon={<BookOpen size={20} />} label="ÔN THI 2K8" active={pathname.startsWith('/category/2k8')} highlight="text-orange-500" />
                        <NavItem href="/category/english" icon={<Globe size={20} />} label="NGOẠI NGỮ" active={pathname.startsWith('/category/english')} highlight="text-blue-500" />
                        <NavItem href="/category/student" icon={<GraduationCap size={20} />} label="SINH VIÊN" active={pathname.startsWith('/category/student')} highlight="text-green-500" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-600 uppercase tracking-widest">Học tập</p>
                        </div>

                        <NavItem href="/videos" icon={<Video size={20} />} label="VIDEO BÀI GIẢNG" active={pathname.startsWith('/videos')} />
                        <NavItem href="/guide" icon={<FileText size={20} />} label="HƯỚNG DẪN" active={pathname.startsWith('/guide')} />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-600 uppercase tracking-widest">Tiện ích</p>
                        </div>

                        <NavItem href="/rewards" icon={<Gift size={20} />} label="QUÀ TẶNG & ĐIỂM" active={pathname.startsWith('/rewards')} highlight="text-red-500 animate-pulse font-black" />
                    </nav>

                    {/* Sidebar Footer CTA */}
                    <div className="p-4 bg-black/30 border-t border-white/10">
                        <Link href="/trial" className="flex items-center justify-center w-full py-3 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white rounded-xl font-black text-sm shadow-lg shadow-blue-900/30 transition-all hover:scale-[1.02] hover:shadow-blue-900/50 active:scale-95">
                            <span className="mr-2">⚡</span> Học Thử Ngay
                        </Link>
                    </div>
                </div>
            </aside>

            {/* spacer for main content to account for sidebar */}
            {isSidebarOpen && <div className="hidden lg:block w-64 h-full fixed top-0 left-0 bg-transparent -z-10"></div>}
        </>
    );
}

function NavItem({ href, icon, label, active = false, highlight = "text-gray-400" }: { href: string, icon: React.ReactNode, label: string, active?: boolean, highlight?: string }) {
    return (
        <Link href={href} className={`group flex items-center px-4 py-3 rounded-xl transition-all font-bold text-sm ${active ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'hover:bg-white/5 text-gray-400 hover:text-white ' + highlight}`}>
            <span className={`mr-3 ${active ? 'text-blue-400' : 'text-gray-600 group-hover:text-white'}`}>{icon}</span>
            {label}
        </Link>
    );
}
