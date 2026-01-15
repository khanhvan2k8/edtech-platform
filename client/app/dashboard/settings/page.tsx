'use client';

import { useState, useEffect } from 'react';
import { User, Lock, Mail, Phone, Save } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
    const [user, setUser] = useState({
        name: '',
        email: '',
        phone: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            setUser(prev => ({ ...prev, name: parsed.name, email: parsed.email }));
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUser(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        toast.loading('Đang cập nhật...');

        try {
            // Simulate API call or call real API if available
            // await api.put('/users/profile', user);
            await new Promise(resolve => setTimeout(resolve, 1000));

            toast.dismiss();
            toast.success('Cập nhật thông tin thành công!');
        } catch (error) {
            console.error(error);
            toast.dismiss();
            toast.error('Có lỗi xảy ra.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 p-8 pt-24 lg:pl-80">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-black mb-8 text-white">Cài đặt tài khoản</h1>

                <div className="bg-gray-900 border border-white/10 rounded-3xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Profile Section */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-blue-400 flex items-center gap-2">
                                <User size={20} /> Thông tin cá nhân
                            </h3>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Họ tên</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="name"
                                            value={user.name}
                                            onChange={handleChange}
                                            className="w-full bg-gray-950 border border-white/10 rounded-xl py-3 px-4 focus:border-blue-500 focus:outline-none transition-colors"
                                        />
                                        <User size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Email</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            name="email"
                                            value={user.email}
                                            disabled
                                            className="w-full bg-gray-950/50 border border-white/5 rounded-xl py-3 px-4 text-gray-500 cursor-not-allowed"
                                        />
                                        <Mail size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr className="border-white/5 my-6" />

                        {/* Security Section */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-purple-400 flex items-center gap-2">
                                <Lock size={20} /> Bảo mật
                            </h3>

                            <div>
                                <label className="block text-sm font-bold text-gray-500 mb-1">Mật khẩu mới</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    placeholder="Nhập mật khẩu mới (nếu muốn đổi)"
                                    value={user.newPassword}
                                    onChange={handleChange}
                                    className="w-full bg-gray-950 border border-white/10 rounded-xl py-3 px-4 focus:border-purple-500 focus:outline-none transition-colors"
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2 group"
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <Save size={20} className="group-hover:scale-110 transition-transform" /> Lưu thay đổi
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}
