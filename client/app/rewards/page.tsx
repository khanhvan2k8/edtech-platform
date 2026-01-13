'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Gift, Wallet, Calendar, AlertCircle, CheckCircle, RotateCcw } from 'lucide-react';

export default function RewardsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('spin');
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [spinning, setSpinning] = useState(false);
    const [spinResult, setSpinResult] = useState<{ rewardValue: number, message: string } | null>(null);
    const [rotation, setRotation] = useState(0);

    // New State for Wallet Features
    const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
    const [withdrawForm, setWithdrawForm] = useState({ amount: 10000, bankName: '', bankAccount: '', qrUrl: '' });
    const [convertPointsValue, setConvertPointsValue] = useState<number | string>(1000);

    // Fetch User Data
    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                // If checking auth on protected page, redirect. If public page, just ignore.
                // router.push('/login'); 
                return;
            }

            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
            const res = await fetch(`${API_URL}/gamification/profile`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setUser(data);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserData();
    }, []);

    // Lucky Spin Function
    const handleSpin = async () => {
        if (!user || user.spinCount <= 0 || spinning) return;

        setSpinning(true);
        setSpinResult(null);

        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
            const res = await fetch(`${API_URL}/gamification/spin`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();

            if (data.success) {
                // Determine target segment
                // Segments: 100(30), 200(90), ???(150), 500(210), 1K(270), 10K(330)
                let targetDeg = 0;
                const r = data.rewardValue;
                const msg = data.message;

                if (r === 100) targetDeg = 30;
                else if (r === 200) targetDeg = 90;
                else if (msg.includes('Mystery')) targetDeg = 150;
                else if (r === 500) targetDeg = 210;
                else if (r === 1000) targetDeg = 270;
                else if (r === 10000) targetDeg = 330;
                else targetDeg = 30; // Default fallback

                // Calculate rotation to land with targetDeg at TOP (0 deg)
                // Wheel rotates CLOCKWISE. 
                // To bring 30deg to 0deg, we need to effectively be at -30deg (or 330deg).
                // Formula: TargetPos = 360 - targetDeg.

                const landingPos = 360 - targetDeg;
                const randomOffset = (Math.random() * 40) - 20; // +/- 20deg randomness
                const newRotation = rotation + (360 * 5) + landingPos + randomOffset; // 5 spins min

                setRotation(newRotation);

                // Wait for animation to finish (4000ms)
                setTimeout(() => {
                    setSpinResult(data);
                    setSpinning(false);
                    fetchUserData(); // Refresh points
                }, 4000);

            } else {
                alert(data.message || 'Spin failed');
                setSpinning(false);
            }
        } catch (error) {
            console.error(error);
            alert('Connection error');
            setSpinning(false);
        }
    };

    // Daily Checkin Function
    const handleCheckin = async () => {
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
            const res = await fetch(`${API_URL}/gamification/daily-checkin`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (data.points) {
                alert(`Điểm danh thành công! +${data.points} điểm. Chuỗi: ${data.streak} ngày.`);
                fetchUserData();
            } else if (data.claimed) {
                alert('Bạn đã điểm danh hôm nay rồi!');
            }
        } catch (error) {
            console.error(error);
        }
    };

    // Convert Points Function
    const handleConvert = async () => {
        if (!user || user.points < convertPointsValue) return alert('Không đủ điểm!');
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
            const res = await fetch(`${API_URL}/gamification/convert`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ points: convertPointsValue })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Đổi điểm thành công!');
                fetchUserData();
            } else {
                alert(data.message);
            }
        } catch (e) {
            console.error(e);
        }
    };

    // Withdraw Request Function
    const handleWithdrawSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
            const res = await fetch(`${API_URL}/gamification/withdraw`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(withdrawForm)
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message);
                setWithdrawModalOpen(false);
                fetchUserData();
            } else {
                alert(data.message);
            }
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading rewards...</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-12 pt-20 px-4 lg:pl-72 lg:pr-8">
            <h1 className="text-3xl font-black text-gray-800 mb-2">🎁 Khu Vực Quà Tặng</h1>
            <p className="text-gray-500 mb-8">Tích điểm, quay thưởng và nhận quà mỗi ngày!</p>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 rounded-full"><Gift className="w-8 h-8" /></div>
                        <div>
                            <p className="text-blue-100 text-sm font-bold uppercase">Điểm Tích Lũy</p>
                            <h3 className="text-3xl font-black">{user?.points?.toLocaleString()} pts</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 rounded-full"><RotateCcw className="w-8 h-8" /></div>
                        <div>
                            <p className="text-purple-100 text-sm font-bold uppercase">Lượt Quay</p>
                            <h3 className="text-3xl font-black">{user?.spinCount} lượt</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 rounded-full"><Wallet className="w-8 h-8" /></div>
                        <div>
                            <p className="text-green-100 text-sm font-bold uppercase">Số Dư Ví</p>
                            <h3 className="text-3xl font-black">{user?.balance?.toLocaleString()} đ</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('spin')}
                        className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider ${activeTab === 'spin' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Vòng Quay
                    </button>
                    <button
                        onClick={() => setActiveTab('checkin')}
                        className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider ${activeTab === 'checkin' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Điểm Danh
                    </button>
                    <button
                        onClick={() => setActiveTab('wallet')}
                        className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider ${activeTab === 'wallet' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Đổi Quà & Rút Tiền
                    </button>
                </div>

                <div className="p-8">
                    {/* SPIN TAB */}
                    {activeTab === 'spin' && (
                        <div className="text-center max-w-lg mx-auto overflow-hidden">
                            <h3 className="text-2xl font-black text-gray-800 mb-4 uppercase">Vòng Quay May Mắn</h3>

                            <div className="relative w-80 h-80 mx-auto mb-8">
                                {/* Pointer (Red Needle) */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20 w-8 h-10">
                                    <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[30px] border-t-red-600 drop-shadow-md"></div>
                                </div>

                                {/* The Wheel */}
                                <div
                                    className="w-full h-full rounded-full border-4 border-white shadow-2xl relative overflow-hidden transition-transform duration-[4000ms] cubic-bezier(0.2, 0.8, 0.2, 1)"
                                    style={{
                                        transform: `rotate(${rotation}deg)`,
                                        background: 'conic-gradient(from 0deg, #3b82f6 0deg 60deg, #10b981 60deg 120deg, #f59e0b 120deg 180deg, #ef4444 180deg 240deg, #8b5cf6 240deg 300deg, #ec4899 300deg 360deg)'
                                    }}
                                >
                                    {/* Wheel Segments Text */}
                                    {[
                                        { val: '100', label: 'PTS', deg: 30 },
                                        { val: '200', label: 'PTS', deg: 90 },
                                        { val: '???', label: 'GIFT', deg: 150 },
                                        { val: '500', label: 'PTS', deg: 210 },
                                        { val: '1K', label: 'PTS', deg: 270 },
                                        { val: '10K', label: 'PTS', deg: 330 },
                                    ].map((seg, i) => (
                                        <div
                                            key={i}
                                            className="absolute w-full h-full top-0 left-0 flex justify-center pt-4"
                                            style={{ transform: `rotate(${seg.deg}deg)` }}
                                        >
                                            <div className="text-white font-black text-lg drop-shadow-md transform -translate-y-2" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
                                                <div className="leading-none">{seg.val}</div>
                                                <div className="text-[10px] opacity-90">{seg.label}</div>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Center Decor */}
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full border-4 border-gray-200 z-10 shadow-inner flex items-center justify-center">
                                        <span className="text-xl">🎰</span>
                                    </div>
                                </div>
                            </div>

                            {spinResult && !spinning && (
                                <div className="bg-green-100 border-2 border-green-400 text-green-800 p-6 rounded-2xl mb-8 animate-bounce shadow-lg">
                                    <h4 className="text-xl font-black mb-1">🎉 CHÚC MỪNG BẠN!</h4>
                                    <p className="font-medium text-lg">{spinResult.message}</p>
                                </div>
                            )}

                            <button
                                onClick={handleSpin}
                                disabled={user?.spinCount <= 0 || spinning}
                                className="w-full py-4 bg-gradient-to-r from-red-500 to-pink-600 text-white font-black text-xl rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed border-b-4 border-red-800"
                            >
                                {spinning ? 'ĐANG QUAY...' : 'QUAY THƯỞNG NGAY'}
                            </button>

                            {user?.spinCount <= 0 && (
                                <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                    <p className="text-sm text-blue-800 font-bold">💡 Mẹo: Đăng nhập liên tục 10 ngày để nhận thêm lượt quay!</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* CHECKIN TAB */}
                    {activeTab === 'checkin' && (
                        <div className="text-center">
                            <h3 className="text-2xl font-black text-gray-800 mb-2">Điểm Danh Hàng Ngày</h3>
                            <p className="text-gray-500 mb-8">Nhận 50-100 điểm mỗi ngày. Duy trì 30 ngày nhận Voucher 20k!</p>

                            <div className="flex justify-center gap-4 mb-8">
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <p className="text-xs text-blue-400 uppercase font-bold">Chuỗi hiện tại</p>
                                    <p className="text-3xl font-black text-blue-600">{user?.streakCount} Ngày</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 max-w-md mx-auto mb-8 text-xs font-bold text-gray-600">
                                <div className="p-2 bg-gray-100 rounded">
                                    Ngày 1
                                    <div className="text-blue-600">50 pts</div>
                                </div>
                                <div className="p-2 bg-gray-100 rounded">
                                    Ngày 2-29
                                    <div className="text-blue-600">100 pts/ngày</div>
                                </div>
                                <div className="p-2 bg-yellow-100 text-yellow-700 rounded border border-yellow-200">
                                    Ngày 30
                                    <div className="text-red-600">Voucher 20k</div>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckin}
                                className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition-transform"
                            >
                                Điểm Danh Ngay
                            </button>
                        </div>
                    )}

                    {/* WALLET TAB */}
                    {activeTab === 'wallet' && (
                        <div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Convert */}
                                <div className="bg-white border border-gray-200 rounded-xl p-6">
                                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                                        <RotateCcw className="w-5 h-5 text-green-500" />
                                        Đổi Điểm Sang Tiền
                                    </h4>
                                    <p className="text-sm text-gray-500 mb-2">Tỷ lệ: 1000 Điểm = 1.000đ</p>
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            className="border rounded px-3 py-2 w-full font-bold"
                                            value={convertPointsValue}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value);
                                                setConvertPointsValue(isNaN(val) ? 0 : val);
                                            }}
                                            step={100}
                                        />
                                        <button
                                            className="px-4 py-2 bg-green-600 text-white font-bold rounded hover:bg-green-700 whitespace-nowrap"
                                            onClick={handleConvert}
                                        >
                                            Đổi Ngay
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">Nhập số điểm cần đổi (bội số của 100).</p>
                                </div>

                                {/* Withdraw */}
                                <div className="bg-white border border-gray-200 rounded-xl p-6">
                                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                                        <Wallet className="w-5 h-5 text-blue-500" />
                                        Rút Tiền
                                    </h4>
                                    <p className="text-sm text-gray-500 mb-4">Tối thiểu: 10.000đ</p>
                                    <button
                                        className="w-full py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200"
                                        onClick={() => setWithdrawModalOpen(true)}
                                    >
                                        Gửi Yêu Cầu Rút
                                    </button>
                                </div>
                            </div>

                            <div className="mt-8">
                                <h4 className="font-bold text-lg mb-4">Lịch Sử Giao Dịch</h4>
                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                    {user?.pointHistory?.map((h: any) => (
                                        <div key={h.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
                                            <div>
                                                <span className="font-bold block text-gray-800">{h.type}</span>
                                                <span className="text-gray-500 text-xs text-gray-400">{new Date(h.createdAt).toLocaleDateString()}</span>
                                                <div className="text-xs text-gray-400 truncate max-w-[200px]">{h.description}</div>
                                            </div>
                                            <span className={h.amount > 0 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                                                {h.amount > 0 ? '+' : ''}{h.amount} pts
                                            </span>
                                        </div>
                                    ))}
                                    {(!user?.pointHistory || user?.pointHistory.length === 0) && (
                                        <p className="text-gray-400 text-center py-4">Chưa có giao dịch nào.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Withdraw Modal */}
            {withdrawModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <h3 className="text-xl font-black mb-4 uppercase">Yêu Cầu Rút Tiền</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Số tiền rút</label>
                                <input
                                    type="number"
                                    className="w-full border p-2 rounded-lg font-bold"
                                    value={withdrawForm.amount}
                                    onChange={e => setWithdrawForm({ ...withdrawForm, amount: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Ngân hàng</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded-lg"
                                    placeholder="MB Bank, VCB..."
                                    value={withdrawForm.bankName}
                                    onChange={e => setWithdrawForm({ ...withdrawForm, bankName: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Số tài khoản</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded-lg"
                                    placeholder="0123xxx"
                                    value={withdrawForm.bankAccount}
                                    onChange={e => setWithdrawForm({ ...withdrawForm, bankAccount: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Link ảnh QR (Bắt buộc)</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded-lg"
                                    placeholder="https://imgur.com/..."
                                    value={withdrawForm.qrUrl}
                                    onChange={e => setWithdrawForm({ ...withdrawForm, qrUrl: e.target.value })}
                                />
                                <p className="text-[10px] text-gray-400 mt-1">Upload ảnh QR lên trang như imgur rồi dán link vào đây.</p>
                            </div>

                            <div className="flex gap-2 pt-4">
                                <button onClick={() => setWithdrawModalOpen(false)} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl text-gray-500">Hủy</button>
                                <button onClick={handleWithdrawSubmit} className="flex-1 py-3 bg-blue-600 font-bold rounded-xl text-white shadow-lg">Gửi Yêu Cầu</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
