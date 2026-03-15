"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import Link from 'next/link';

export default function Register() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Captcha State
    const [captcha, setCaptcha] = useState<{ num1: number; num2: number } | null>(null);
    const [captchaInput, setCaptchaInput] = useState('');

    useEffect(() => {
        setCaptcha({ num1: Math.floor(Math.random() * 10), num2: Math.floor(Math.random() * 10) });
    }, []);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        // 1. Check Captcha
        if (!captcha || parseInt(captchaInput) !== captcha.num1 + captcha.num2) {
            setError("Sai kết quả captcha!");
            setCaptcha({ num1: Math.floor(Math.random() * 10), num2: Math.floor(Math.random() * 10) });
            setCaptchaInput('');
            return;
        }

        // 2. Check Password
        if (form.password !== form.confirmPassword) {
            setError("Mật khẩu không khớp");
            return;
        }

        if (form.password.length < 6) {
            setError("Mật khẩu phải có ít nhất 6 ký tự");
            return;
        }

        try {
            setLoading(true);
            const res = await api.post('/auth/register', {
                name: form.name,
                email: form.email,
                password: form.password,
                username: form.email.split('@')[0], // Auto-generate username from email
            });

            // Auto-login after registration (backend returns token)
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            // Redirect to homepage
            window.location.href = '/';
        } catch (err: any) {
            setError(err.response?.data?.message || 'Đăng ký thất bại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050505] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 ui-card p-8">
                <div>
                    <h2 className="mt-2 text-center text-4xl font-black text-white">
                        EduZone
                    </h2>
                    <p className="mt-2 text-center text-2xl font-bold text-blue-400">
                        Tạo Tài Khoản
                    </p>
                    <p className="mt-2 text-center text-sm text-gray-400">
                        Đăng ký để mua khóa học và theo dõi tiến độ
                    </p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg text-center text-sm">
                        {error}
                    </div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleRegister}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-300 mb-1">Họ và tên của bạn</label>
                            <input
                                type="text"
                                required
                                className="appearance-none rounded-xl relative block w-full px-4 py-3 ui-input font-medium transition-colors"
                                placeholder="Ví dụ: Nguyễn Văn A"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-300 mb-1">Email đăng nhập</label>
                            <input
                                type="email"
                                required
                                className="appearance-none rounded-xl relative block w-full px-4 py-3 ui-input font-medium transition-colors"
                                placeholder="email@example.com"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-1">Mật khẩu</label>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 ui-input font-medium transition-colors"
                                    placeholder="*******"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-1">Nhập lại</label>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 ui-input font-medium transition-colors"
                                    placeholder="*******"
                                    value={form.confirmPassword}
                                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 italic">* Mật khẩu cần t nhất 6 ký tự</p>

                        {/* CAPTCHA IMPROVED */}
                        <div className="bg-white/5 p-5 rounded-xl border border-white/10 flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-blue-400 uppercase mb-1">Xác thực người dùng</span>
                                <span className="font-black text-white text-2xl tracking-widest bg-black/40 px-3 py-1 rounded-lg border border-white/10 shadow-sm text-center">
                                    {captcha ? `${captcha.num1} + ${captcha.num2} = ?` : "..."}
                                </span>
                            </div>
                            <input
                                type="number"
                                required
                                className="w-24 h-12 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-center font-black text-xl text-white shadow-sm"
                                placeholder="..."
                                value={captchaInput}
                                onChange={(e) => setCaptchaInput(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="ui-btn ui-btn-primary group relative w-full flex justify-center py-4 px-4 border border-transparent text-base font-black uppercase tracking-wider focus:outline-none"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Đang tạo tài khoản...
                                </span>
                            ) : 'Đăng Ký Ngay'}
                        </button>
                    </div>

                    <div className="text-center mt-6">
                        <Link href="/login" className="text-sm font-bold text-gray-400 hover:text-white transition-colors">
                            Đã có tài khoản? <span className="text-blue-400 underline decoration-2 underline-offset-2">Đăng nhập tại đây</span>
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
