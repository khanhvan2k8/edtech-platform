"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../lib/api';

export default function CreateCourse() {
    const router = useRouter();
    const [form, setForm] = useState({
        title: '',
        description: '',
        price: '',
        category: 'IELTS',
        videoUrl: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/courses', form);
            router.push('/admin');
        } catch (err) {
            alert('Failed to create course');
        }
    };

    return (
        <div className="max-w-3xl mx-auto py-12 px-4">
            <h1 className="text-2xl font-bold mb-8">Add New Course</h1>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Course Title</label>
                    <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea required rows={4} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                    />
                </div>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Price (VND)</label>
                        <input required type="number" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Category</label>
                        <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                        >
                            <option value="IELTS">IELTS</option>
                            <option value="PROGRAMMING">Programming</option>
                            <option value="HIGH_SCHOOL">High School</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Video Demo URL</label>
                    <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={form.videoUrl} onChange={e => setForm({ ...form, videoUrl: e.target.value })}
                    />
                </div>
                <div className="flex justify-end pt-4">
                    <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
                        Create Course
                    </button>
                </div>
            </form>
        </div>
    );
}
