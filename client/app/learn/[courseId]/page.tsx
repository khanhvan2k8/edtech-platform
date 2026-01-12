"use client";
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import VideoPlayer from '@/components/VideoPlayer';
import { CheckCircle, Play, ChevronRight, ChevronLeft, Menu, X, BookOpen, Clock, Award } from 'lucide-react';
import Link from 'next/link';

interface Lesson {
    id: string;
    title: string;
    description: string;
    videoUrl: string;
    order: number;
    duration: number;
}

interface LessonProgress {
    lessonId: string;
    completed: boolean;
    lastPosition: number;
}

interface Course {
    id: string;
    title: string;
}

export default function LearnPage() {
    const { courseId } = useParams();
    const router = useRouter();
    const [course, setCourse] = useState<Course | null>(null);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const [courseRes, lessonsRes, progressRes] = await Promise.all([
                api.get(`/courses/${courseId}`),
                api.get(`/lessons/course/${courseId}`),
                api.get(`/progress/course/${courseId}`)
            ]);

            setCourse(courseRes.data);
            setLessons(lessonsRes.data);

            const progressMap: Record<string, LessonProgress> = {};
            progressRes.data.lessonProgress.forEach((p: any) => {
                progressMap[p.lessonId] = p;
            });
            setProgress(progressMap);

            if (lessonsRes.data.length > 0) {
                setActiveLesson(lessonsRes.data[0]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleProgressUpdate = async (p: { watchedTime: number, duration: number, percentage: number }) => {
        if (!activeLesson) return;

        // Auto mark as complete if > 90%
        const isCompleted = p.percentage > 90 || progress[activeLesson.id]?.completed;

        if (p.watchedTime % 10 < 1 || isCompleted) { // Save every 10 seconds or when completed
            try {
                await api.post('/progress/lesson', {
                    lessonId: activeLesson.id,
                    watchedTime: Math.floor(p.watchedTime),
                    lastPosition: Math.floor(p.watchedTime),
                    completed: isCompleted
                });

                if (isCompleted && !progress[activeLesson.id]?.completed) {
                    setProgress(prev => ({
                        ...prev,
                        [activeLesson.id]: {
                            ...prev[activeLesson.id],
                            completed: true
                        }
                    }));
                }
            } catch (err) {
                console.error("Progress update failed", err);
            }
        }
    };

    if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white text-xl animate-pulse">Loading Your Journey...</div>;

    return (
        <div className="flex h-screen bg-gray-950 overflow-hidden text-gray-100 font-sans">
            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-gray-900 border-r border-gray-800 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
                <div className="p-6 flex items-center justify-between border-b border-gray-800">
                    <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent truncate">
                        {course?.title}
                    </h2>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <div className="overflow-y-auto h-[calc(100%-80px)] p-4 space-y-2">
                    {lessons.map((lesson, index) => (
                        <button
                            key={lesson.id}
                            onClick={() => setActiveLesson(lesson)}
                            className={`w-full flex items-start p-4 rounded-xl transition-all duration-300 group ${activeLesson?.id === lesson.id
                                    ? 'bg-blue-600/20 border border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]'
                                    : 'hover:bg-gray-800 border border-transparent'
                                }`}
                        >
                            <div className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${progress[lesson.id]?.completed
                                    ? 'bg-green-500 border-green-500'
                                    : activeLesson?.id === lesson.id ? 'border-blue-400' : 'border-gray-600'
                                }`}>
                                {progress[lesson.id]?.completed ? (
                                    <CheckCircle size={14} className="text-white" />
                                ) : (
                                    <span className={`text-[10px] font-bold ${activeLesson?.id === lesson.id ? 'text-blue-400' : 'text-gray-500'}`}>
                                        {index + 1}
                                    </span>
                                )}
                            </div>
                            <div className="ml-4 text-left">
                                <p className={`text-sm font-bold leading-tight transition-colors ${activeLesson?.id === lesson.id ? 'text-blue-400' : 'text-gray-300'
                                    }`}>
                                    {lesson.title}
                                </p>
                                <div className="flex items-center mt-1 text-[10px] text-gray-500 space-x-2">
                                    <Clock size={10} />
                                    <span>{Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}</span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 bg-gray-950">
                {/* Header */}
                <header className="h-16 flex items-center justify-between px-6 bg-gray-900 border-b border-gray-800">
                    <div className="flex items-center space-x-4">
                        <button onClick={() => setIsSidebarOpen(true)} className={`lg:hidden text-gray-400 hover:text-white ${isSidebarOpen ? 'hidden' : 'block'}`}>
                            <Menu size={24} />
                        </button>
                        <nav className="flex items-center text-sm font-medium text-gray-400 space-x-2">
                            <Link href="/" className="hover:text-blue-400 transition-colors">Home</Link>
                            <ChevronRight size={14} />
                            <Link href="/courses" className="hover:text-blue-400 transition-colors">Courses</Link>
                            <ChevronRight size={14} />
                            <span className="text-gray-100 truncate max-w-[200px]">{course?.title}</span>
                        </nav>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
                    <div className="max-w-5xl mx-auto space-y-8">
                        {/* Video Section */}
                        {activeLesson ? (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <VideoPlayer
                                    src={activeLesson.videoUrl}
                                    initialTime={progress[activeLesson.id]?.lastPosition || 0}
                                    onProgress={handleProgressUpdate}
                                />

                                <div className="bg-gray-900 rounded-3xl p-8 border border-gray-800 shadow-2xl">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                        <h1 className="text-3xl font-black text-white">{activeLesson.title}</h1>
                                        <div className="flex items-center space-x-3">
                                            <button className="flex items-center space-x-2 px-5 py-2.5 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-all font-bold border border-gray-700 hover:border-gray-500">
                                                <ChevronLeft size={20} />
                                                <span>Bài trước</span>
                                            </button>
                                            <button className="flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all font-bold shadow-[0_10px_30px_rgba(59,130,246,0.3)] hover:-translate-y-1">
                                                <span>Tiếp theo</span>
                                                <ChevronRight size={20} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-gray-400 text-lg leading-relaxed">{activeLesson.description}</p>

                                    <div className="mt-8 pt-8 border-t border-gray-800 grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="flex items-center space-x-4 p-4 bg-gray-800/50 rounded-2xl border border-gray-700/50">
                                            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl"><BookOpen size={24} /></div>
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Tài liệu</p>
                                                <p className="text-sm font-bold text-gray-200">5 PDF & Phụ đề</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4 p-4 bg-gray-800/50 rounded-2xl border border-gray-700/50">
                                            <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl"><Award size={24} /></div>
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Chứng nhận</p>
                                                <p className="text-sm font-bold text-gray-200">Khi hoàn thành</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4 p-4 bg-gray-800/50 rounded-2xl border border-gray-700/50">
                                            <div className="p-3 bg-green-500/20 text-green-400 rounded-xl"><Play size={24} /></div>
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Tốc độ</p>
                                                <p className="text-sm font-bold text-gray-200">Tùy chỉnh linh hoạt</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
                                <div className="p-6 bg-blue-500/10 text-blue-400 rounded-full animate-bounce"><BookOpen size={48} /></div>
                                <h3 className="text-2xl font-bold">Hãy chọn một bài học để bắt đầu!</h3>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
