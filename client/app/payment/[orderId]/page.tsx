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
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Đang tải thông tin...</p>
                </div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black text-gray-900 mb-2">Thanh Toán Đơn Hàng</h1>
                    <p className="text-gray-600">Quét mã QR hoặc chuyển khoản theo hướng dẫn</p>
                </div>

                {/* Status Banner */}
                {order.status === 'PAID' && (
                    <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-6 flex items-center gap-4">
                        <CheckCircle className="text-green-600" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-green-900">Thanh toán thành công!</h3>
                            <p className="text-green-700">Khóa học đã được kích hoạt. Đang chuyển hướng...</p>
                        </div>
                    </div>
                )}

                {order.status === 'EXPIRED' && (
                    <div className="bg-red-50 border-2 border-red-500 rounded-xl p-6 mb-6 flex items-center gap-4">
                        <XCircle className="text-red-600" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-red-900">Đơn hàng đã hết hạn</h3>
                            <p className="text-red-700">Vui lòng tạo đơn hàng mới để tiếp tục</p>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-8">

                    {/* Left: QR Code */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Quét Mã QR</h2>

                        <div className="bg-white p-4 rounded-xl border-2 border-blue-100 mb-6 relative">
                            <Image
                                src={`https://img.vietqr.io/image/MB-99910022008-compact2.jpg?amount=${order.totalAmount}&addInfo=${encodeURIComponent(order.transferContent)}&accountName=VAN%20TIEN%20KHANH`}
                                alt="QR MB Bank"
                                width={400}
                                height={400}
                                className="mx-auto rounded-lg"
                                unoptimized
                            />
                            <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                                Quét là xong!
                            </div>
                        </div>

                        <div className="text-center space-y-2">
                            <p className="text-sm font-medium text-gray-600">Ngân hàng MB Bank</p>
                            <p className="text-xl font-black text-blue-900 uppercase tracking-wide">VAN TIEN KHANH</p>
                            <div className="flex items-center justify-center gap-2">
                                <p className="text-lg font-bold text-gray-800">99910022008</p>
                                <button onClick={() => copyToClipboard('99910022008')} className="text-blue-600 hover:text-blue-800">
                                    <Copy size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right: Payment Instructions */}
                    <div className="space-y-6">

                        {/* Amount - MEGA SIZE */}
                        <div className="bg-white rounded-2xl shadow-xl p-8 text-center border-2 border-red-100">
                            <h3 className="text-lg font-bold text-gray-600 mb-2 uppercase tracking-wide">Số tiền cần chuyển</h3>
                            <div className="text-5xl md:text-6xl font-black text-red-600 tracking-tight">
                                {order.totalAmount.toLocaleString()}đ
                            </div>
                            <p className="text-red-500 text-sm font-bold mt-2">(Vui lòng chuyển chính xác số tiền này)</p>
                        </div>

                        {/* Transfer Content */}
                        <div className="bg-white rounded-2xl shadow-xl p-6">
                            <h3 className="text-lg font-bold text-gray-700 mb-3">Nội dung chuyển khoản</h3>
                            <div className="flex items-center gap-2 bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                                <code className="flex-1 text-lg font-bold text-blue-900">{order.transferContent}</code>
                                <button
                                    onClick={() => copyToClipboard(order.transferContent)}
                                    className="p-2 hover:bg-blue-200 rounded-lg transition-colors"
                                >
                                    {copied ? <CheckCheck className="text-green-600" size={20} /> : <Copy className="text-blue-600" size={20} />}
                                </button>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">👆 Click để copy</p>
                        </div>

                        {/* Warning */}
                        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-6">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-1" size={24} />
                                <div>
                                    <h4 className="font-bold text-yellow-900 mb-2">⚠️ LƯU Ý QUAN TRỌNG</h4>
                                    <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                                        <li>Phải chuyển <strong>ĐÚNG SỐ TIỀN</strong>: {order.totalAmount.toLocaleString()}đ</li>
                                        <li>Phải ghi <strong>ĐÚNG NỘI DUNG</strong>: {order.transferContent}</li>
                                        <li><strong>GIỮ LẠI BILL</strong> làm bằng chứng</li>
                                        <li>Nếu sai thông tin → <strong>KHÔNG ĐƯỢC HỖ TRỢ</strong></li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Timer */}
                        {order.status === 'PENDING' && (
                            <div className="bg-white rounded-2xl shadow-xl p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Clock className="text-orange-600" size={24} />
                                        <span className="font-bold text-gray-700">Thời gian còn lại:</span>
                                    </div>
                                    <div className="text-2xl font-black text-orange-600">{timeLeft}</div>
                                </div>
                            </div>
                        )}

                        {/* Auto-checking message */}
                        {order.status === 'PENDING' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                                <p className="text-sm text-blue-700">
                                    ✨ Hệ thống sẽ <strong>tự động kiểm tra</strong> thanh toán mỗi 5 giây
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Course List */}
                <div className="mt-8 bg-white rounded-2xl shadow-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Khóa học trong đơn hàng</h3>
                    <div className="flex flex-wrap gap-2">
                        {order.courseIds.map((courseId, idx) => (
                            <span key={idx} className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-medium text-sm">
                                {courseId}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
