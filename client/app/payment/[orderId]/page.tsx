"use client";
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import api from '../../../lib/api';
import { Clock, CheckCircle, XCircle, AlertCircle, Copy, CheckCheck } from 'lucide-react';

interface Order {
    id: string;
    paymentCode: string;
    transferContent: string;
    totalAmount: number;
    expiresAt: string;
    status: string;
    courseIds: string[];
    paidAt?: string;
}

export default function PaymentPage() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.orderId as string;

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [timeLeft, setTimeLeft] = useState<string>('');

    // Fetch order details
    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await api.get(`/orders/${orderId}`);
                const orderData = res.data.data || res.data.order;
                if (orderData) {
                    setOrder({
                        ...orderData,
                        transferContent: orderData.paymentCode // Ensure content is set
                    });
                }
            } catch (error) {
                console.error('Failed to fetch order:', error);
                alert('Không tìm thấy đơn hàng');
                router.push('/');
            } finally {
                setLoading(false);
            }
        };

        if (orderId) {
            fetchOrder();
        }
    }, [orderId, router]);

    // Countdown timer
    useEffect(() => {
        if (!order) return;

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const expiry = new Date(order.expiresAt).getTime();
            const distance = expiry - now;

            if (distance < 0) {
                setTimeLeft('Đã hết hạn');
                clearInterval(interval);
                return;
            }

            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
        }, 1000);

        return () => clearInterval(interval);
    }, [order]);

    // Poll payment status every 5 seconds
    useEffect(() => {
        if (!order || order.status !== 'PENDING') return;

        const pollInterval = setInterval(async () => {
            try {
                const res = await api.post(`/orders/${orderId}/check-payment`);
                if (res.data.order.status === 'PAID') {
                    setOrder(res.data.order);
                    setTimeout(() => {
                        router.push('/?payment=success');
                    }, 2000);
                }
            } catch (error) {
                console.error('Payment check failed:', error);
            }
        }, 5000);

        return () => clearInterval(pollInterval);
    }, [order, orderId, router]);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#050505] text-white">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-400 font-bold">Đang tải thông tin đơn hàng...</p>
                </div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-[#050505] text-gray-100 py-24 px-4 overflow-x-hidden relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[20%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-600/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
            </div>

            <div className="max-w-4xl mx-auto relative z-10">

                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-4">Thanh Toán Đơn Hàng</h1>
                    <p className="text-gray-400 text-lg">Quét mã QR hoặc chuyển khoản theo hướng dẫn dưới đây</p>
                </div>

                {/* Status Banner */}
                {order.status === 'PAID' && (
                    <div className="bg-green-500/10 border border-green-500 rounded-3xl p-6 mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
                        <CheckCircle className="text-green-500" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-green-400">Thanh toán thành công!</h3>
                            <p className="text-green-300">Khóa học đã được kích hoạt. Đang chuyển hướng...</p>
                        </div>
                    </div>
                )}

                {order.status === 'EXPIRED' && (
                    <div className="bg-red-500/10 border border-red-500 rounded-3xl p-6 mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
                        <XCircle className="text-red-500" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-red-500">Đơn hàng đã hết hạn</h3>
                            <p className="text-red-400">Vui lòng tạo đơn hàng mới để tiếp tục</p>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-8">

                    {/* Left: QR Code */}
                    <div className="bg-white/5 backdrop-blur-xl rounded-[32px] border border-white/10 p-8 shadow-2xl">
                        <h2 className="text-2xl font-bold text-white mb-6 text-center uppercase tracking-wide">Quét Mã QR</h2>

                        <div className="bg-white p-4 rounded-2xl border-2 border-blue-500 mb-6 relative shadow-[0_0_30px_rgba(37,99,235,0.2)]">
                            <Image
                                src={`https://img.vietqr.io/image/MB-99910022008-compact.png?amount=${order.totalAmount}&addInfo=${encodeURIComponent(order.transferContent)}&accountName=VAN%20TIEN%20KHANH`}
                                alt="QR MB Bank"
                                width={400}
                                height={400}
                                className="mx-auto rounded-xl"
                                unoptimized
                            />
                            <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-lg">
                                Quét là xong!
                            </div>
                        </div>

                        <div className="text-center space-y-2">
                            <p className="text-sm font-medium text-gray-400">Ngân hàng MB Bank</p>
                            <p className="text-xl font-black text-blue-400 uppercase tracking-wide">VAN TIEN KHANH</p>
                            <div className="flex items-center justify-center gap-3">
                                <p className="text-lg font-bold text-white tracking-widest bg-white/10 px-3 py-1 rounded-lg">99910022008</p>
                                <button onClick={() => copyToClipboard('99910022008')} className="text-blue-400 hover:text-white transition-colors bg-blue-500/10 p-2 rounded-lg hover:bg-blue-500">
                                    <Copy size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right: Payment Instructions */}
                    <div className="space-y-6">

                        {/* Amount - MEGA SIZE */}
                        <div className="bg-white/5 backdrop-blur-xl rounded-[32px] border border-white/10 p-8 text-center shadow-lg relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-[50px] group-hover:bg-red-500/20 transition-all"></div>
                            <h3 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-widest">Số tiền cần chuyển</h3>
                            <div className="text-5xl md:text-6xl font-black text-red-500 tracking-tighter drop-shadow-lg">
                                {order.totalAmount.toLocaleString()}đ
                            </div>
                            <p className="text-red-400 text-xs font-bold mt-2 uppercase tracking-wide">(Vui lòng chuyển chính xác)</p>
                        </div>

                        {/* Transfer Content */}
                        <div className="bg-white/5 backdrop-blur-xl rounded-[32px] border border-white/10 p-6">
                            <h3 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-widest">Nội dung chuyển khoản</h3>
                            <div className="flex items-center gap-3 bg-blue-600/20 border border-blue-500/50 rounded-2xl p-4">
                                <code className="flex-1 text-xl font-mono font-bold text-blue-400 tracking-wide text-center">{order.transferContent}</code>
                                <button
                                    onClick={() => copyToClipboard(order.transferContent)}
                                    className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-lg"
                                >
                                    {copied ? <CheckCheck size={20} /> : <Copy size={20} />}
                                </button>
                            </div>
                            <p className="text-xs text-center text-gray-500 mt-3">👆 Click nút bên cạnh để copy chính xác</p>
                        </div>

                        {/* Warning */}
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-[32px] p-6">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="text-yellow-500 flex-shrink-0 mt-1" size={24} />
                                <div>
                                    <h4 className="font-bold text-yellow-400 mb-2 uppercase tracking-wide">LƯU Ý QUAN TRỌNG</h4>
                                    <ul className="text-sm text-gray-300 space-y-2 list-disc list-inside">
                                        <li>Phải chuyển <strong className="text-white">ĐÚNG SỐ TIỀN</strong></li>
                                        <li>Phải ghi <strong className="text-white">ĐÚNG NỘI DUNG</strong></li>
                                        <li>Nếu sai thông tin → <strong className="text-red-400">KHÔNG ĐƯỢC HỖ TRỢ</strong></li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Timer */}
                        {order.status === 'PENDING' && (
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Clock className="text-orange-500 animate-pulse" size={24} />
                                    <span className="font-bold text-gray-400">Thời gian giữ đơn:</span>
                                </div>
                                <div className="text-2xl font-black text-orange-500 font-mono">{timeLeft}</div>
                            </div>
                        )}

                        {/* Auto-checking message */}
                        {order.status === 'PENDING' && (
                            <div className="text-center animate-pulse">
                                <p className="text-sm text-blue-400 font-bold">
                                    ✨ Hệ thống đang tự động kiểm tra giao dịch...
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Course List */}
                <div className="mt-8 bg-white/5 border border-white/10 rounded-[32px] p-8 backdrop-blur-xl">
                    <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-wide border-b border-white/10 pb-4">Khóa học trong đơn hàng</h3>
                    <div className="flex flex-wrap gap-3">
                        {order.courseIds.map((courseId, idx) => (
                            <span key={idx} className="bg-white/10 border border-white/10 text-gray-300 px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                {courseId}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
