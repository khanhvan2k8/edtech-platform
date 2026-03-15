"use client";
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../lib/api';

function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl') || '/';
    const isExpired = searchParams.get('expired') === 'true';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            const res = await api.post('/auth/login', { identifier: email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            // Hard redirect to force state update + navigation
            window.location.href = callbackUrl;
        } catch (err: any) {
            setError(err.response?.data?.message || 'Đăng nhập thất bại');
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
                        Đăng Nhập
                    </p>
                    <p className="mt-2 text-center text-sm text-gray-400">
                        Chào mừng trở lại! Đăng nhập để tiếp tục
                    </p>
                </div>

                {isExpired && (
                    <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 px-4 py-3 rounded-lg text-center text-sm font-medium">
                        🔒 Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!
                    </div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg text-center text-sm font-medium animate-shake">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-300 mb-1">Email đăng nhập</label>
                            <input
                                type="email"
                                required
                                className="appearance-none rounded-xl relative block w-full px-4 py-3 ui-input font-medium transition-colors"
                                placeholder="email@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-300 mb-1">Mật khẩu</label>
                            <input
                                type="password"
                                required
                                className="appearance-none rounded-xl relative block w-full px-4 py-3 ui-input font-medium transition-colors"
                                placeholder="Nhập mật khẩu của bạn"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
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
                                    Đang xử lý...
                                </span>
                            ) : 'Đăng Nhập Ngay'}
                        </button>
                    </div>

                    <div className="text-center mt-6">
                        <Link href="/register" className="text-sm font-bold text-gray-400 hover:text-white transition-colors">
                            Chưa có tài khoản? <span className="text-blue-400 underline decoration-2 underline-offset-2">Đăng ký miễn phí</span>
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Login() {
    return (
        <Suspense>
            <LoginForm />
        </Suspense>
    )
}
