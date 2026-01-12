"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { CheckCircle, Award, ArrowRight } from 'lucide-react';

interface Course {
    id: string;
    title: string;
    price: number;
    category: string;
    thumbnail: string;
    description: string;
}

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [category, setCategory] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            setIsLoading(true);
            try {
                const url = category ? `/courses?category=${category}` : '/courses';
                const res = await api.get(url);
                setCourses(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCourses();
    }, [category]);

    return (
        <div className="min-h-screen bg-black text-gray-100 selection:bg-blue-500/30">
            {/* Hero Section for Courses */}
            <div className="relative pt-32 pb-20 px-6 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0">
                    <div className="absolute top-[-10%] left-[10%] w-[30%] h-[30%] bg-blue-600/10 rounded-full blur-[100px] animate-pulse"></div>
                    <div className="absolute bottom-[10%] right-[10%] w-[30%] h-[30%] bg-purple-600/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
                </div>

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                        <div className="text-center md:text-left">
                            <h1 className="text-6xl md:text-7xl font-black tracking-tighter mb-4 animate-in fade-in slide-in-from-left-4 duration-1000">
                                <span className="text-white">Thư Viện</span> <br />
                                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Tri Thức 🎓</span>
                            </h1>
                            <p className="text-gray-400 text-xl max-w-xl leading-relaxed">
                                Khám phá hàng trăm khóa học chất lượng cao, từ IELTS đến Lập trình chuyên sâu.
                            </p>
                        </div>

                        <div className="bg-gray-900/50 backdrop-blur-xl p-8 rounded-[32px] border border-white/5 shadow-2xl min-w-[320px]">
                            <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Lọc theo danh mục</p>
                            <div className="space-y-3">
                                {['', 'IELTS', 'PROGRAMMING', 'HIGH_SCHOOL'].map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => setCategory(cat)}
                                        className={`w-full text-left px-5 py-3 rounded-xl font-bold transition-all flex items-center justify-between group ${category === cat
                                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                            }`}
                                    >
                                        <span>{cat === '' ? '🌟 Tất Cả Khóa Học' : cat === 'IELTS' ? '📚 IELTS' : cat === 'PROGRAMMING' ? '💻 Lập Trình' : '🎯 THPT'}</span>
                                        {category === cat && <CheckCircle size={14} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Courses Grid */}
            <div className="max-w-7xl mx-auto px-6 pb-32">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-gray-900/50 h-[450px] rounded-[40px] animate-pulse border border-white/5"></div>
                        ))}
                    </div>
                ) : courses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {courses.map((course) => (
                            <div key={course.id} className="group relative bg-gray-900/30 backdrop-blur-sm border border-white/5 rounded-[40px] overflow-hidden hover:bg-gray-900/50 hover:border-blue-500/30 transition-all duration-500 flex flex-col h-full transform hover:-translate-y-4">
                                {/* Image & Badges */}
                                <div className="relative h-64 overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent z-10 opacity-60"></div>
                                    <img
                                        src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80"}
                                        alt={course.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />

                                    <div className="absolute top-6 left-6 z-20">
                                        <div className="px-4 py-2 bg-blue-600 text-white text-[10px] font-black rounded-full shadow-2xl tracking-widest uppercase">
                                            {course.category}
                                        </div>
                                    </div>

                                    <div className="absolute top-6 right-6 z-20">
                                        <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-blue-600 transition-colors cursor-pointer">
                                            <Award size={20} />
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-8 flex-1 flex flex-col relative z-20">
                                    <div className="flex items-center space-x-1 mb-4">
                                        {[1, 2, 3, 4, 5].map(s => <span key={s} className="text-yellow-400 text-xs">★</span>)}
                                        <span className="text-gray-500 text-[10px] font-bold ml-2">(4.9/5)</span>
                                    </div>

                                    <h3 className="text-2xl font-black text-white mb-3 group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
                                        {course.title}
                                    </h3>

                                    <p className="text-gray-500 text-sm mb-8 line-clamp-2 leading-relaxed">
                                        {course.description}
                                    </p>

                                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-1">Giá Ưu Đãi</p>
                                            <p className="text-2xl font-black text-white">
                                                {course.price.toLocaleString('vi-VN')}₫
                                            </p>
                                        </div>

                                        <Link href={`/courses/${course.id}`} className="flex items-center space-x-2 px-6 py-3 bg-white/5 hover:bg-blue-600 text-white font-bold rounded-2xl transition-all group/btn border border-white/10">
                                            <span>Chi Tiết</span>
                                            <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>
                                </div>

                                {/* Hover Glow */}
                                <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/5 transition-colors pointer-events-none"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-40 bg-gray-900/20 rounded-[40px] border border-dashed border-white/10">
                        <div className="text-6xl mb-6">🔍</div>
                        <h3 className="text-2xl font-bold text-white mb-2">Không tìm thấy khóa học nào</h3>
                        <p className="text-gray-500">Hãy thử chọn một danh mục khác hoặc quay lại sau.</p>
                        <button onClick={() => setCategory('')} className="mt-8 text-blue-400 font-bold hover:underline">Xem tất cả khóa học</button>
                    </div>
                )}
            </div>

            {/* CTA Footer for Courses */}
            <div className="max-w-7xl mx-auto px-6 mb-32">
                <div className="relative p-12 md:p-20 bg-gradient-to-br from-blue-600 to-purple-700 rounded-[60px] overflow-hidden shadow-3xl text-center">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>
                    <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight">
                        Sẵn sàng để trở thành <br /> <span className="italic opacity-80 decoration-white underline decoration-4">chuyên gia?</span>
                    </h2>
                    <Link href="/register" className="inline-flex items-center space-x-4 px-12 py-6 bg-white text-blue-600 font-black rounded-[24px] hover:scale-105 transition-all shadow-2xl">
                        <span>ĐĂNG KÝ NGAY HÔM NAY</span>
                        <ArrowRight size={24} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
