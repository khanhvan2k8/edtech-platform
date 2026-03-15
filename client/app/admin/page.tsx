"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import { Plus, Trash, Users, DollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    interface Course {
        id: string;
        title: string;
        price: number;
        category: string;
        contentUrl?: string;
    }

    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Basic role check (Frontend only, real check is backend)
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.role !== 'ADMIN') {
            router.push('/');
            return;
        }

        const fetchData = async () => {
            try {
                const res = await api.get('/courses');
                setCourses(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [router]);

    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    const handleEdit = (course: Course) => {
        setEditingCourse(course);
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCourse) return;
        try {
            await api.put(`/courses/${editingCourse.id}`, editingCourse);
            setCourses(courses.map(c => c.id === editingCourse.id ? editingCourse : c));
            setEditingCourse(null);
            toast.success('Cập nhật khóa học thành công');
        } catch (err) {
            console.error(err);
            toast.error('Cập nhật thất bại');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        toast('Chức năng xóa cần cập nhật backend routes', { duration: 3000 });
    };

    if (loading) return <div className="p-10 text-center text-gray-300">Loading Admin...</div>;

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 text-gray-100">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-3xl font-black text-white">Admin Dashboard</h1>
                <Link href="/admin/create-course" className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-900/30">
                    <Plus className="h-5 w-5" /> Add New Course
                </Link>
            </div>

            {/* Edit Modal */}
            {editingCourse && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="ui-card p-6 max-w-md w-full shadow-2xl">
                        <h2 className="text-xl font-black mb-4 text-white">Edit Course</h2>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-300">Title</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full ui-input shadow-sm p-3"
                                    value={editingCourse.title}
                                    onChange={e => setEditingCourse({ ...editingCourse, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300">Price</label>
                                <input
                                    type="number"
                                    className="mt-1 block w-full ui-input shadow-sm p-3"
                                    value={editingCourse.price}
                                    onChange={e => setEditingCourse({ ...editingCourse, price: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300">Category</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full ui-input shadow-sm p-3"
                                    value={editingCourse.category}
                                    onChange={e => setEditingCourse({ ...editingCourse, category: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300">Drive / Content Link</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full ui-input shadow-sm p-3"
                                    value={editingCourse.contentUrl || ''}
                                    onChange={e => setEditingCourse({ ...editingCourse, contentUrl: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-2 mt-4">
                                <button type="button" onClick={() => setEditingCourse(null)} className="ui-btn ui-btn-ghost px-4 py-2">Cancel</button>
                                <button type="submit" className="ui-btn ui-btn-primary px-4 py-2">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white/5 p-6 rounded-2xl shadow-sm border border-white/10 flex items-center space-x-4">
                    <div className="p-3 bg-blue-600/20 text-blue-400 rounded-full">
                        <Users className="h-8 w-8" />
                    </div>
                    <div>
                        <div className="text-gray-400">Total Students</div>
                        <div className="text-2xl font-black text-white">--</div>
                    </div>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl shadow-sm border border-white/10 flex items-center space-x-4">
                    <div className="p-3 bg-green-600/20 text-green-400 rounded-full">
                        <DollarSign className="h-8 w-8" />
                    </div>
                    <div>
                        <div className="text-gray-400">Total Revenue</div>
                        <div className="text-2xl font-black text-white">--</div>
                    </div>
                </div>
            </div>

            <div className="ui-card rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10">
                    <h3 className="text-lg font-black text-white">Manage Courses</h3>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-white/5">
                        <tr>
                            <th className="px-6 py-3 text-xs font-black text-gray-400 uppercase">Title</th>
                            <th className="px-6 py-3 text-xs font-black text-gray-400 uppercase">Category</th>
                            <th className="px-6 py-3 text-xs font-black text-gray-400 uppercase">Price</th>
                            <th className="px-6 py-3 text-xs font-black text-gray-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                        {courses.map(course => (
                            <tr key={course.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4 text-white font-bold">{course.title}</td>
                                <td className="px-6 py-4">
                                    <span className="px-2 inline-flex text-xs leading-5 font-bold rounded-full bg-blue-600/20 text-blue-300 border border-blue-600/20">
                                        {course.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-300 font-mono">{course.price.toLocaleString()} VND</td>
                                <td className="px-6 py-4 flex space-x-2">
                                    <button onClick={() => handleEdit(course)} className="text-blue-400 hover:text-blue-300 font-bold">
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(course.id)} className="text-red-400 hover:text-red-300">
                                        <Trash className="h-5 w-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
