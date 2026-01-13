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
            <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:pl-72 shadow-sm">

                {/* Mobile Toggle */}
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 text-gray-600">
                    {isSidebarOpen ? <X /> : <Menu />}
                </button>

                {/* Search Bar */}
                <div className="flex-1 max-w-2xl mx-auto px-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="TÌM KIẾM KHÓA HỌC..."
                            className="w-full pl-10 pr-4 py-2 bg-blue-50/50 border border-blue-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm font-bold placeholder-blue-300 text-blue-800"
                        />
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-blue-400" />
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center space-x-3">
                    <button className="hidden md:flex items-center bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-lg btn-vintage font-bold text-xs uppercase tracking-wider">
                        <FileText className="w-4 h-4 mr-2" />
                        Mở Sheet Học
                    </button>

                    <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full">
                        <ShoppingCart className="w-5 h-5" />
                        <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">0</span>
                    </button>

                    {user ? (
                        <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded-lg" onClick={handleLogout}>
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                                {user.name.charAt(0)}
                            </div>
                        </div>
                    ) : (
                        <Link href="/login" className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-blue-600">
                            <User className="w-4 h-4" />
                            Đăng nhập
                        </Link>
                    )}
                </div>
            </header>

            {/* Left Sidebar */}
            <aside className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-white border-r border-gray-200 shadow-xl transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Brand Logo */}
                    <div className="h-16 flex items-center px-6 border-b border-gray-100 bg-gray-50 overflow-hidden relative">
                        <style>{`
                            @keyframes dinoWalk {
                                0% { transform: translateX(0) scaleX(1); }
                                45% { transform: translateX(80px) scaleX(1); }
                                50% { transform: translateX(80px) scaleX(-1); }
                                95% { transform: translateX(0) scaleX(-1); }
                                100% { transform: translateX(0) scaleX(1); }
                            }
                        `}</style>
                        <Link href="/" className="flex items-center gap-1 relative group w-full">
                            {/* Dino Mascot */}
                            <img
                                src="/dino-3d.png"
                                alt="EduZone Dino"
                                className="absolute -top-6 left-0 w-10 h-10 z-20"
                                style={{ animation: 'dinoWalk 8s infinite linear' }}
                            />

                            <span className="text-2xl font-black tracking-tight relative z-10">
                                <span className="text-gray-800">Edu</span>
                                <span className="text-blue-600">Zone</span>
                            </span>
                            <span className="text-xs font-bold bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-0.5 rounded-full shadow-sm relative z-10">Premium</span>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
                        <NavItem href="/" icon={<Home size={20} />} label="TRANG CHỦ" active />
                        <NavItem href="/courses" icon={<ShoppingBag size={20} />} label="CỬA HÀNG" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-400 uppercase tracking-widest">Danh mục</p>
                        </div>

                        <NavItem href="/category/2k8" icon={<BookOpen size={20} />} label="ÔN THI 2K8" highlight="text-orange-500" />
                        <NavItem href="/category/english" icon={<Globe size={20} />} label="NGOẠI NGỮ" highlight="text-blue-500" />
                        <NavItem href="/category/student" icon={<GraduationCap size={20} />} label="SINH VIÊN" highlight="text-green-600" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-400 uppercase tracking-widest">Học tập</p>
                        </div>

                        <NavItem href="/videos" icon={<Video size={20} />} label="VIDEO BÀI GIẢNG" />
                        <NavItem href="/guide" icon={<FileText size={20} />} label="HƯỚNG DẪN" />

                        <div className="pt-4 pb-2">
                            <p className="px-4 text-xs font-black text-gray-400 uppercase tracking-widest">Tiện ích</p>
                        </div>

                        <NavItem href="/rewards" icon={<Gift size={20} />} label="QUÀ TẶNG & ĐIỂM" highlight="text-pink-600" />
                    </nav>

                    {/* Sidebar Footer CTA */}
                    <div className="p-4 bg-gray-50 border-t border-gray-200">
                        <Link href="/trial" className="flex items-center justify-center w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold btn-vintage uppercase text-sm">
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

function NavItem({ href, icon, label, active = false, highlight = "text-gray-700" }: any) {
    return (
        <Link href={href} className={`flex items-center px-4 py-3 rounded-xl transition-all font-bold text-sm ${active ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-100 ' + highlight}`}>
            <span className={`mr-3 ${active ? 'text-blue-600' : 'text-gray-400'}`}>{icon}</span>
            {label}
        </Link>
    );
}
