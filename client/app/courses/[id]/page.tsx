"use client";
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/api';
import { CheckCircle, Play } from 'lucide-react';

interface Course {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    videoUrl?: string;
    contentUrl?: string;
}

export default function CourseDetail() {
    const { id } = useParams();
    const router = useRouter();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);

    const [isEnrolled, setIsEnrolled] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchCourseData = async () => {
            try {
                // 1. Get Course Info
                const courseRes = await api.get(`/courses/${id}`);
                setCourse(courseRes.data);

                // 2. Check Enrollment (if logged in)
                const token = localStorage.getItem('token');
                if (token) {
                    try {
                        const enrollRes = await api.get('/courses/my-courses');
                        const myCourses = enrollRes.data;
                        const hasEnrolled = myCourses.some((e: any) => e.courseId === id);
                        setIsEnrolled(hasEnrolled);
                    } catch (e) {
                        console.error("Failed to check enrollment", e);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchCourseData();
    }, [id]);

    const handleBuy = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const res = await api.post('/payment/create-order', { courseId: course?.id });
            router.push(`/checkout/${res.data.orderId}`);
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to create order');
        }
    }

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (!course) return <div className="p-10 text-center">Course not found</div>;

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-gray-900 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-extrabold mb-4">{course.title}</h1>
                    <p className="text-xl text-gray-300 max-w-2xl">{course.description}</p>
                    <div className="mt-8 flex items-center space-x-4">
                        <span className="text-3xl font-bold text-yellow-400">{course.price.toLocaleString('vi-VN')} VND</span>
                        <button
                            onClick={handleBuy}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition"
                        >
                            Buy Now
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-gray-50 p-6 rounded-xl border">
                        <h2 className="text-2xl font-bold mb-4">What you'll learn</h2>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[1, 2, 3, 4].map(i => (
                                <li key={i} className="flex items-center space-x-2 text-gray-700">
                                    <CheckCircle className="h-5 w-5 text-green-500" />
                                    <span>Master critical skills in {course.category}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Course Content</h2>
                        <p className="text-gray-600">Access unrestricted high-quality video lessons and PDF materials.</p>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                        <div className="aspect-video bg-gray-200 mb-4 rounded-lg flex items-center justify-center relative group cursor-pointer">
                            <Play className="h-16 w-16 text-gray-500 group-hover:text-blue-600 transition" />
                            <span className="absolute bottom-4 text-sm text-gray-600 font-medium">Preview Video</span>
                        </div>

                        {isEnrolled ? (
                            <>
                                <div className="bg-green-100 text-green-800 p-4 rounded-lg mb-4 text-center font-bold">
                                    ✅ You own this course
                                </div>
                                {course.contentUrl && (
                                    <a
                                        href={course.contentUrl}
                                        target="_blank"
                                        className="block w-full text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg mb-4"
                                    >
                                        📂 Access Materials (Drive)
                                    </a>
                                )}
                            </>
                        ) : (
                            <button
                                onClick={handleBuy}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg mb-4"
                            >
                                Enroll Now
                            </button>
                        )}
                        <p className="text-center text-sm text-gray-500">30-Day Money-Back Guarantee</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
