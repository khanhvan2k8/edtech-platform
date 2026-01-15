"use client";
import Link from 'next/link';
// Deploy trigger: v1.1 - Premium Badge Update
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
    Search, ShoppingCart, User, LogOut,
    Home, BookOpen, GraduationCap, Video,
    FileText, Menu, X, ShoppingBag, Globe, Gift, Wallet
} from 'lucide-react';

export default function Navbar() {
    const router = useRouter();
    const [user, setUser] = useState<{ name: string } | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }

        // Auto collapse sidebar on mobile
        const handleResize = () => {
            if (window.innerWidth < 1024) setIsSidebarOpen(false);
            else setIsSidebarOpen(true);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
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

                    <button className="relative p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                        <ShoppingCart className="w-5 h-5" />
                        <span className="absolute top-0 right-0 h-4 w-4 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full animate-pulse">0</span>
                    </button>

                    {user ? (
                        <div className="flex items-center gap-2 cursor-pointer hover:bg-white/10 px-2 py-1 rounded-lg transition-colors" onClick={handleLogout}>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-lg">
                                {user.name.charAt(0)}
                            </div>
                        </div>
                    ) : (
                        <Link href="/login" className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-white transition-colors">
                            <User className="w-4 h-4" />
                            Đăng nhập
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
                        <NavItem href="/" icon={<Home size={20} />} label="TRANG CHỦ" active />
                        <NavItem href="/courses" icon={<ShoppingBag size={20} />} label="CỬA HÀNG" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-600 uppercase tracking-widest">Danh mục</p>
                        </div>

                        <NavItem href="/category/2k8" icon={<BookOpen size={20} />} label="ÔN THI 2K8" highlight="text-orange-500" />
                        <NavItem href="/category/english" icon={<Globe size={20} />} label="NGOẠI NGỮ" highlight="text-blue-500" />
                        <NavItem href="/category/student" icon={<GraduationCap size={20} />} label="SINH VIÊN" highlight="text-green-500" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-600 uppercase tracking-widest">Học tập</p>
                        </div>

                        <NavItem href="/videos" icon={<Video size={20} />} label="VIDEO BÀI GIẢNG" />
                        <NavItem href="/guide" icon={<FileText size={20} />} label="HƯỚNG DẪN" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-600 uppercase tracking-widest">Tiện ích</p>
                        </div>

                        <NavItem href="/rewards" icon={<Gift size={20} />} label="QUÀ TẶNG & ĐIỂM" highlight="text-red-500 animate-pulse font-black" />
                    </nav>

                    {/* Sidebar Footer CTA */}
                    <div className="p-4 bg-white/5 border-t border-white/10">
                        <Link href="/trial" className="flex items-center justify-center w-full py-3 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-xl font-bold btn-vintage uppercase text-sm shadow-lg shadow-red-900/20 transition-all hover:scale-[1.02]">
                            <span className="mr-2">🔥</span> Học Thử Ngay
                        </Link>
                    </div>
                </div>
            </aside>

            {/* spacer for main content to account for sidebar */}
            {isSidebarOpen && <div className="hidden lg:block w-64 h-full fixed top-0 left-0 bg-transparent -z-10"></div>}
        </>
    );
}

function NavItem({ href, icon, label, active = false, highlight = "text-gray-400" }: any) {
    return (
        <Link href={href} className={`flex items-center px-4 py-3 rounded-xl transition-all font-bold text-sm ${active ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'hover:bg-white/5 text-gray-400 hover:text-white ' + highlight}`}>
            <span className={`mr-3 ${active ? 'text-blue-400' : 'text-gray-600 group-hover:text-white'}`}>{icon}</span>
            {label}
        </Link>
    );
}
