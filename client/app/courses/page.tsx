"use client";
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { CheckCircle, Award, ArrowRight, ChevronDown, ChevronUp, Lock, Unlock, PlayCircle } from 'lucide-react';
import Snowfall from 'react-snowfall';

interface Course {
    id: string;
    title: string;
    price: number;
    category: string;
    thumbnail: string;
    description: string;
    children?: Course[]; // Sub-courses
    parentId?: string | null;
    contentUrl?: string;
}

interface Enrollment {
    courseId: string;
}

// Helper function to match Homepage Pricing Logic
const getDisplayPrice = (course: Course) => {
    if (course.price === 0) return 0; // Respect free courses
    const c = (course.category || '').toUpperCase();
    // Special Exams
    if (['ĐÁNH GIÁ', 'ĐGNL', 'ĐGTD', 'APT', 'HSA', 'TSA', 'TƯ DUY'].some(k => c.includes(k))) return 129000;
    // Standard
    return 39000;
};

export default function Courses() {
    const router = useRouter();
    const [courses, setCourses] = useState<Course[]>([]);
    const [enrollments, setEnrollments] = useState<Set<string>>(new Set());
    const [categoryFilter, setCategoryFilter] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
    const [snowCount, setSnowCount] = useState(0);

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateSnow = () => {
            if (mq.matches) return setSnowCount(0);
            setSnowCount(window.innerWidth < 768 ? 40 : 100);
        };
        updateSnow();
        mq.addEventListener('change', updateSnow);
        window.addEventListener('resize', updateSnow);

        const fetchData = async () => {
            setIsLoading(true);
            try {
                // Fetch Courses
                // Note: The API should now return only Main Courses (parentId=null) with children included
                const coursesRes = await api.get('/courses');
                let allCourses = coursesRes.data;

                // Client-side filtering if API returns everything (safety net)
                // Filter out sub-courses from the main list if not already filtered by API
                allCourses = allCourses.filter((c: Course) => !c.parentId);

                setCourses(allCourses);

                // Fetch Enrollments (if logged in)
                const token = localStorage.getItem('token');
                if (token) {
                    try {
                        const enrollRes = await api.get('/courses/my/enrollments');
                        const enrolledIds = new Set<string>(enrollRes.data.map((e: any) => String(e.courseId)));
                        setEnrollments(enrolledIds);
                    } catch (e) {
                        console.error("Failed to fetch enrollments", e);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();

        return () => {
            mq.removeEventListener('change', updateSnow);
            window.removeEventListener('resize', updateSnow);
        };
    }, []);

    // Group courses by Category (Subject)
    const groupedCourses = useMemo(() => {
        const groups: Record<string, Course[]> = {};

        let filtered = courses;
        if (categoryFilter) {
            // Fuzzy match or exact match
            filtered = courses.filter(c => c.category === categoryFilter || c.category.includes(categoryFilter));
        }

        filtered.forEach(course => {
            const cat = course.category || "Uncategorized";
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(course);
        });

        // Sort categories if needed? Or keep insertion order?
        return groups;
    }, [courses, categoryFilter]);

    const handleCourseClick = (course: Course) => {
        const isEnrolled = enrollments.has(course.id);

        if (isEnrolled) {
            // Toggle Expand
            setExpandedCourseId(curr => curr === course.id ? null : course.id);
        } else {
            if (confirm(`Vui lòng thanh toán để mở khóa toàn bộ nội dung khóa học "${course.title}".\n\nBạn có muốn thanh toán ngay?`)) {
                // Determine category to advise user
                const price = getDisplayPrice(course);

                // Since this page is the "Learning" page, redirecting to Homepage store is likely better for Purchase
                // Or we can direct to simple payment page if we had one.
                // For now, let's redirect to Homepage with category filter
                router.push('/');
            }
        }
    };

    return (
        <div className="min-h-screen bg-black text-gray-100 selection:bg-blue-500/30 overflow-x-hidden relative">

            {/* SNOWFALL EFFECT */}
            <Snowfall
                snowflakeCount={snowCount}
                style={{
                    position: 'fixed',
                    width: '100vw',
                    height: '100vh',
                    zIndex: 1
                }}
            />

            {/* Hero Section */}
            <div className="relative pt-32 pb-10 px-6 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0">
                    <div className="absolute top-[-10%] left-[10%] w-[30%] h-[30%] bg-blue-600/10 rounded-full blur-[100px] animate-pulse"></div>
                    <div className="absolute bottom-[10%] right-[10%] w-[30%] h-[30%] bg-purple-600/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
                </div>

                <div className="max-w-7xl mx-auto relative z-10 text-center">
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 break-words">
                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Chương Trình Học</span>
                    </h1>
                    <p className="text-gray-400 text-xl max-w-2xl mx-auto">
                        Hệ thống bài giảng chuyên sâu theo lộ trình chuẩn.
                    </p>
                </div>
            </div>

            {/* Filter */}
            <div className="sticky top-20 z-50 bg-black/80 backdrop-blur-xl border-y border-white/5 mb-10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap gap-4 justify-center">
                    {['', 'TOÁN', 'VẬT LÍ', 'HÓA HỌC', 'TIẾNG ANH', 'VĂN', 'SINH', 'ĐGNL'].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setCategoryFilter(cat)}
                            className={`px-4 py-2 rounded-full font-bold text-sm transition-all border ${(categoryFilter === cat || (!categoryFilter && cat === ''))
                                ? 'bg-white text-black border-white'
                                : 'bg-transparent text-gray-400 border-white/10 hover:border-white/30 hover:text-white'
                                }`}
                        >
                            {cat === '' ? 'Tất Cả' : cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Groups */}
            <div className="max-w-7xl mx-auto px-6 pb-32 space-y-20 relative z-10">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-900/50 rounded-3xl animate-pulse"></div>)}
                    </div>
                ) : Object.keys(groupedCourses).length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-gray-500 text-xl">Chưa có khóa học nào trong danh mục này.</p>
                    </div>
                ) : (
                    Object.entries(groupedCourses).map(([groupName, groupCourses]) => (
                        <div key={groupName} className="animate-in fade-in duration-700">
                            {/* Group Title */}
                            <div className="flex items-center space-x-4 mb-8">
                                <div className="h-8 w-1 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                                <h2 className="text-3xl font-black text-white uppercase tracking-wide break-words">
                                    Môn {groupName}
                                </h2>
                            </div>

                            {/* Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {groupCourses.map(course => {
                                    const isEnrolled = enrollments.has(course.id);
                                    const isExpanded = expandedCourseId === course.id;
                                    const displayPrice = getDisplayPrice(course);

                                    return (
                                        <div
                                            key={course.id}
                                            className={`
                                                relative bg-gray-900/40 border border-white/5 rounded-[32px] overflow-hidden transition-all duration-500 flex flex-col
                                                ${isExpanded ? 'ring-2 ring-blue-500/50 bg-gray-900/80 shadow-2xl scale-[1.02] z-10' : 'hover:bg-gray-900/60 hover:-translate-y-2'}
                                            `}
                                        >
                                            {/* Main Card Content (Clickable) */}
                                            <div
                                                onClick={() => handleCourseClick(course)}
                                                className="cursor-pointer group p-6 flex flex-col h-full"
                                            >
                                                {/* Header */}
                                                <div className="flex justify-between items-start mb-6 gap-2">
                                                    <div className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold text-blue-300 uppercase tracking-wider backdrop-blur-md whitespace-nowrap overflow-hidden text-ellipsis max-w-[60%]">
                                                        {course.category}
                                                    </div>
                                                    {isEnrolled ? (
                                                        <div className="flex items-center space-x-1 text-green-400 bg-green-400/10 px-3 py-1 rounded-full shrink-0">
                                                            <CheckCircle size={14} />
                                                            <span className="text-xs font-bold">Đã Sở Hữu</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center space-x-1 text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-full shrink-0">
                                                            <Lock size={14} />
                                                            <span className="text-xs font-bold">Chưa Mở</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Title & Info */}
                                                <h3 className="text-xl font-bold text-white mb-2 leading-snug group-hover:text-blue-400 transition-colors break-words line-clamp-3">
                                                    {course.title}
                                                </h3>
                                                <p className="text-gray-500 text-sm mb-4 line-clamp-2 break-words">
                                                    {course.description}
                                                </p>

                                                {/* Meta */}
                                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                                                    <div className="text-white font-black text-lg">
                                                        {displayPrice === 0 ? 'Miễn Phí' : `${displayPrice.toLocaleString('vi-VN')}₫`}
                                                    </div>
                                                    <div className={`
                                                        w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                                                        ${isExpanded ? 'bg-blue-600 rotate-180' : 'bg-white/5 group-hover:bg-blue-600'}
                                                    `}>
                                                        {isExpanded ? <ChevronUp size={20} className="text-white" /> : <ChevronDown size={20} className="text-white" />}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Expanded Content */}
                                            {isExpanded && (
                                                <div className="bg-black/40 border-t border-white/5 p-4 space-y-2 animate-in slide-in-from-top-2">
                                                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 pl-2">
                                                        Nội dung khóa học
                                                    </h4>
                                                    {course.children?.map(child => (
                                                        <div key={child.id} className="flex items-center p-3 rounded-xl hover:bg-white/10">
                                                            <PlayCircle size={16} className="text-blue-400 mr-3 shrink-0" />
                                                            <span className="text-sm text-gray-300 truncate">{child.title}</span>
                                                        </div>
                                                    ))}
                                                    {/* Main Course Link if available */}
                                                    {course.contentUrl && (
                                                        <a
                                                            href={course.contentUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center p-3 rounded-xl bg-blue-600/10 border border-blue-600/30 hover:bg-blue-600 hover:text-white transition-all mt-4 justify-center"
                                                        >
                                                            <span className="text-sm font-bold text-blue-400 hover:text-white">Truy cập toàn bộ tài liệu</span>
                                                        </a>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
