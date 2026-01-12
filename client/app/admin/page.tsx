"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import { Plus, Trash, Users, DollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
            alert("Course updated successfully");
        } catch (err) {
            console.error(err);
            alert("Failed to update course");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        alert("Delete function requires updating backend routes.");
    };

    if (loading) return <div className="p-10 text-center">Loading Admin...</div>;

    return (
        <div className="max-w-7xl mx-auto py-12 px-4">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <Link href="/admin/create-course" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
                    <Plus className="h-5 w-5" /> Add New Course
                </Link>
            </div>

            {/* Edit Modal */}
            {editingCourse && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h2 className="text-xl font-bold mb-4">Edit Course</h2>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Title</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    value={editingCourse.title}
                                    onChange={e => setEditingCourse({ ...editingCourse, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Price</label>
                                <input
                                    type="number"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    value={editingCourse.price}
                                    onChange={e => setEditingCourse({ ...editingCourse, price: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Category</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    value={editingCourse.category}
                                    onChange={e => setEditingCourse({ ...editingCourse, category: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Drive / Content Link</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    value={editingCourse.contentUrl || ''}
                                    onChange={e => setEditingCourse({ ...editingCourse, contentUrl: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-2 mt-4">
                                <button type="button" onClick={() => setEditingCourse(null)} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-xl shadow-sm border flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                        <Users className="h-8 w-8" />
                    </div>
                    <div>
                        <div className="text-gray-500">Total Students</div>
                        <div className="text-2xl font-bold">--</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border flex items-center space-x-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-full">
                        <DollarSign className="h-8 w-8" />
                    </div>
                    <div>
                        <div className="text-gray-500">Total Revenue</div>
                        <div className="text-2xl font-bold">--</div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="px-6 py-4 border-b">
                    <h3 className="text-lg font-bold">Manage Courses</h3>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Title</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Price</th>
                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {courses.map(course => (
                            <tr key={course.id}>
                                <td className="px-6 py-4">{course.title}</td>
                                <td className="px-6 py-4">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                        {course.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4">{course.price.toLocaleString()} VND</td>
                                <td className="px-6 py-4 flex space-x-2">
                                    <button onClick={() => handleEdit(course)} className="text-blue-600 hover:text-blue-900">
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(course.id)} className="text-red-600 hover:text-red-900">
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
