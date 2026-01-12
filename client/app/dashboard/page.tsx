"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Play, BookOpen, Clock, Award, ChevronRight, LayoutDashboard, Settings, User, LogOut, Search, TrendingUp, BarChart3, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Course {
    id: string;
    title: string;
    thumbnail: string;
    description: string;
    videoUrl?: string;
    category: string;
}

interface Enrollment {
    id: string;
    course: Course;
    createdAt: string;
}

export default function Dashboard() {
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [user, setUser] = useState<{ name: string; email: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const storedUser = localStorage.getItem('user');
                if (storedUser) setUser(JSON.parse(storedUser));

                const res = await api.get('/courses/my/enrollments');
                setEnrollments(res.data);
            } catch (err) {
                console.error(err);
                if ((err as any).response?.status === 401) router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 flex font-sans">
            {/* Sidebar */}
            <aside className="w-72 bg-gray-900 border-r border-white/5 flex flex-col hidden lg:flex">
                <div className="p-8">
                    <Link href="/" className="text-2xl font-black bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        EduZone
                    </Link>
                </div>

                <nav className="flex-1 px-4 space-y-1">
                    <Link href="/dashboard" className="flex items-center space-x-3 px-4 py-3 bg-blue-600/10 text-blue-400 rounded-xl font-bold">
                        <LayoutDashboard size={20} />
                        <span>Tổng quan</span>
                    </Link>
                    <Link href="/courses" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-xl transition-all font-medium">
                        <BookOpen size={20} />
                        <span>Tất cả khóa học</span>
                    </Link>
                    <Link href="/dashboard/settings" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-xl transition-all font-medium">
                        <Settings size={20} />
                        <span>Cài đặt</span>
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/5">
                    <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-red-400 transition-colors">
                        <LogOut size={20} />
                        <span className="font-bold">Đăng xuất</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="h-20 bg-gray-900/50 backdrop-blur-xl border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-40">
                    <div>
                        <h2 className="text-xl font-black text-white">Dashboard</h2>
                    </div>
                    <div className="flex items-center space-x-6">
                        <div className="relative hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="text"
                                placeholder="Tìm kiếm bài học..."
                                className="bg-gray-800 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors w-64"
                            />
                        </div>
                        <div className="flex items-center space-x-3 border-l border-white/10 pl-6">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-white">{user?.name || 'Học viên'}</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Học viên Pro</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-black">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dashboard Scroll Area */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="max-w-6xl mx-auto space-y-10">

                        {/* Welcome Box */}
                        <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-[40px] p-10 overflow-hidden shadow-2xl">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>
                            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h3 className="text-4xl font-black text-white mb-2">Chào mừng trở lại, {user?.name || 'Học viên'}! 👋</h3>
                                    <p className="text-white/80 text-lg">Bạn đã hoàn thành 65% lộ trình tuần này. Tiếp tục phát huy nhé!</p>
                                </div>
                                <Link href="/courses" className="px-8 py-4 bg-white text-blue-600 font-black rounded-2xl hover:scale-105 transition-all shadow-xl">
                                    Học tiếp bài mới
                                </Link>
                            </div>
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                { label: "Khóa học", value: enrollments.length.toString(), icon: <BookOpen />, color: "blue" },
                                { label: "Giờ học", value: "24.5", icon: <Clock />, color: "purple" },
                                { label: "Tiến độ", value: "78%", icon: <TrendingUp />, color: "emerald" },
                                { label: "Chứng chỉ", value: "2", icon: <BarChart3 />, color: "orange" }
                            ].map((stat, i) => (
                                <div key={i} className="bg-gray-900 border border-white/5 p-6 rounded-3xl group hover:border-blue-500/30 transition-all">
                                    <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-500/10 text-${stat.color}-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                        {stat.icon}
                                    </div>
                                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
                                    <h4 className="text-3xl font-black text-white mt-1">{stat.value}</h4>
                                </div>
                            ))}
                        </div>

                        {/* My Courses Section */}
                        <section>
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-white">Khóa học của tôi</h3>
                                <Link href="/courses" className="text-blue-400 font-bold text-sm hover:underline">Khám phá thêm</Link>
                            </div>

                            {enrollments.length === 0 ? (
                                <div className="text-center py-24 bg-gray-900/50 rounded-[40px] border border-dashed border-white/10">
                                    <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-500">
                                        <BookOpen size={32} />
                                    </div>
                                    <h4 className="text-xl font-bold text-white mb-2">Bạn chưa tham gia khóa học nào</h4>
                                    <p className="text-gray-500 mb-8">Hơn 500+ bài học đang chờ đón bạn!</p>
                                    <Link href="/courses" className="px-8 py-3 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-500 transition-all">
                                        Xem danh sách khóa học
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {enrollments.map((en) => (
                                        <div key={en.id} className="group bg-gray-900/50 border border-white/5 rounded-[40px] overflow-hidden hover:bg-gray-900 hover:border-blue-500/30 transition-all duration-500 flex flex-col sm:flex-row h-full">
                                            <div className="w-full sm:w-48 h-48 sm:h-auto order-first sm:order-none relative overflow-hidden">
                                                <img
                                                    src={en.course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80"}
                                                    alt={en.course.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Play className="text-white fill-white" size={40} />
                                                </div>
                                            </div>
                                            <div className="flex-1 p-8 flex flex-col justify-between">
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{en.course.category}</span>
                                                        <span className="text-[10px] font-bold text-gray-500">Tham gia: {new Date(en.createdAt).toLocaleDateString('vi-VN')}</span>
                                                    </div>
                                                    <h4 className="text-xl font-black text-white mb-4 line-clamp-1">{en.course.title}</h4>

                                                    {/* Progress Bar Mockup */}
                                                    <div className="w-full h-1.5 bg-white/5 rounded-full mb-6">
                                                        <div className="w-2/3 h-full bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] animate-pulse"></div>
                                                    </div>
                                                </div>

                                                <Link href={`/learn/${en.course.id}`} className="flex items-center justify-center space-x-2 w-full py-3 bg-white/5 hover:bg-blue-600 text-white font-bold rounded-2xl transition-all border border-white/5 group/btn">
                                                    <span>Tiếp tục học</span>
                                                    <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Accomplishments */}
                        <div className="bg-gray-900 border border-white/5 rounded-[40px] p-10 flex flex-col md:flex-row items-center gap-10">
                            <div className="w-24 h-24 bg-yellow-500/10 rounded-full flex items-center justify-center text-yellow-500 flex-shrink-0 border border-yellow-500/20">
                                <Award size={48} />
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="text-2xl font-black text-white mb-2">Kho chứng chỉ của bạn</h3>
                                <p className="text-gray-500 italic">"Kiến thức là nền tảng của thành công. Hãy tiếp tục tích lũy và tỏa sáng."</p>
                            </div>
                            <div className="md:ml-auto">
                                <button className="px-8 py-3 bg-gray-800 text-gray-300 font-bold rounded-xl opacity-50 cursor-not-allowed">Chưa có chứng chỉ</button>
                            </div>
                        </div>
                    </div>
                    {/* Padding Bottom */}
                    <div className="h-20"></div>
                </div>
            </main>
        </div>
    );
}
