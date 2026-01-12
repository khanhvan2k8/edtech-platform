"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import Link from 'next/link';

export default function Register() {
    const router = useRouter();
    const [step, setStep] = useState(1); // 1: Info, 2: OTP
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');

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
            setError("Incorrect CAPTCHA answer");
            setCaptcha({ num1: Math.floor(Math.random() * 10), num2: Math.floor(Math.random() * 10) });
            setCaptchaInput('');
            return;
        }

        // 2. Check Password
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
            setStep(2);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/verify-otp', { email: form.email, otp });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Verification failed');
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        {step === 1 ? "Create your account" : "Verify Email"}
                    </h2>
                    {step === 2 && <p className="text-center text-sm text-gray-500 mt-2">Enter the code sent to {form.email}</p>}
                </div>
                {error && <div className="text-red-500 text-center text-sm">{error}</div>}

                {step === 1 ? (
                    <form className="mt-8 space-y-6" onSubmit={handleRegister}>
                        <div className="space-y-4">
                            <div>
                                <input
                                    type="text"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    placeholder="Full Name"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    placeholder="Email address"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    placeholder="Password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    placeholder="Confirm Password"
                                    value={form.confirmPassword}
                                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                                />
                            </div>

                            {/* CAPTCHA */}
                            <div className="bg-gray-100 p-4 rounded-md flex items-center justify-between">
                                <span className="font-bold text-gray-700 text-lg select-none">
                                    {captcha ? `${captcha.num1} + ${captcha.num2} = ?` : "Loading..."}
                                </span>
                                <input
                                    type="number"
                                    required
                                    className="w-20 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-blue-500 text-center"
                                    placeholder="?"
                                    value={captchaInput}
                                    onChange={(e) => setCaptchaInput(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                Next Step
                            </button>
                        </div>
                        <div className="text-center mt-4">
                            <Link href="/login" className="text-sm text-blue-600 hover:underline">
                                Already have an account? Sign in
                            </Link>
                        </div>
                    </form>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleVerify}>
                        <div>
                            <input
                                type="text"
                                required
                                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-center tracking-widest text-2xl"
                                placeholder="123456"
                                maxLength={6}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        </div>
                        <div>
                            <button
                                type="submit"
                                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                                Verify & Login
                            </button>
                        </div>
                        <div className="text-center mt-4">
                            <button type="button" onClick={() => setStep(1)} className="text-sm text-gray-500 hover:underline">
                                Back to Register
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
