"use client";
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import api from '../../../lib/api';
import { Clock, CheckCircle, XCircle, AlertCircle, Copy, CheckCheck, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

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

    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isUpdating, setIsUpdating] = useState(false);

    const [courseTitleMap, setCourseTitleMap] = useState<Record<string, string>>({});

    const BANK = {
        bankName: 'MB Bank',
        accountName: 'VAN TIEN KHANH',
        accountNo: '0362649235',
        vietQrPrefix: 'MB-0362649235-compact2',
    };

    useEffect(() => {
        const fetchCourseTitles = async () => {
            try {
                const res = await api.get('/courses');
                const items = Array.isArray(res.data) ? res.data : [];
                const map: Record<string, string> = {};

                for (const c of items) {
                    if (c?.id && c?.title) map[String(c.id)] = String(c.title);
                    if (Array.isArray(c?.children)) {
                        for (const child of c.children) {
                            if (child?.id && child?.title) map[String(child.id)] = String(child.title);
                        }
                    }
                }

                setCourseTitleMap(map);
            } catch {
                // Non-blocking: if it fails, we fallback to showing IDs
            }
        };

        fetchCourseTitles();
    }, []);

    // Fetch order details
    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await api.get(`/orders/${orderId}`);
                const orderData = res.data.data || res.data.order;
                if (orderData) {
                    setOrder({
                        ...orderData,
                        transferContent: orderData.paymentCode
                    });
                    setSelectedIds(orderData.courseIds);
                }
            } catch (error) {
                console.error('Failed to fetch order:', error);
                toast.error('Không tìm thấy đơn hàng');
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

    const handleToggleCourse = (id: string) => {
        if (selectedIds.includes(id)) {
            // Prevent deselecting the last item
            if (selectedIds.length === 1) {
                toast.error('Bạn phải chọn ít nhất một khóa học!');
                return;
            }
            setSelectedIds(selectedIds.filter(i => i !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const calculateNewTotal = () => {
        const count = selectedIds.length;
        let total = 0;
        if (count === 1) total = 39000;
        else if (count === 2) total = 59000;
        else if (count === 3) total = 99000;
        else if (count === 4) total = 139000;
        else if (count >= 5) total = count * 30000;
        else total = count * 39000;
        return total;
    };

    const handleUpdateOrder = async () => {
        if (isUpdating) return;
        setIsUpdating(true);
        try {
            const res = await api.put(`/orders/${orderId}`, {
                courseIds: selectedIds
            });

            if (res.data.success) {
                const updatedOrder = res.data.order;
                setOrder({
                    ...updatedOrder,
                    transferContent: updatedOrder.paymentCode
                });
                toast.success('Cập nhật đơn hàng thành công! Vui lòng quét lại mã QR mới.');
            }
        } catch (error) {
            console.error("Update failed", error);
            toast.error('Cập nhật thất bại, vui lòng thử lại.');
        } finally {
            setIsUpdating(false);
        }
    };

    const hasChanges = order && (
        selectedIds.length !== order.courseIds.length ||
        !selectedIds.every(id => order.courseIds.includes(id))
    );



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
                {order && order.status === 'PAID' && (
                    <div className="bg-green-500/10 border border-green-500 rounded-3xl p-6 mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
                        <CheckCircle className="text-green-500" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-green-400">Thanh toán thành công!</h3>
                            <p className="text-green-300">Khóa học đã được kích hoạt. Đang chuyển hướng...</p>
                        </div>
                    </div>
                )}

                {order && order.status === 'EXPIRED' && (
                    <div className="bg-red-500/10 border border-red-500 rounded-3xl p-6 mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
                        <XCircle className="text-red-500" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-red-500">Đơn hàng đã hết hạn</h3>
                            <p className="text-red-400">Vui lòng tạo đơn hàng mới để tiếp tục</p>
                        </div>
                    </div>
                )}

                {order && (
                    <div className="grid md:grid-cols-2 gap-8">

                        {/* Left: QR Code */}
                        <div className="ui-card backdrop-blur-xl rounded-[32px] p-8 shadow-2xl">
                            <h2 className="text-2xl font-bold text-white mb-6 text-center uppercase tracking-wide">Quét Mã QR</h2>

                            <div className="bg-white p-4 rounded-2xl border-2 border-blue-500 mb-6 relative shadow-[0_0_30px_rgba(37,99,235,0.2)]">
                                <Image
                                    src={`https://img.vietqr.io/image/${BANK.vietQrPrefix}.png?amount=${order.totalAmount}&addInfo=${encodeURIComponent(order.transferContent)}&accountName=${encodeURIComponent(BANK.accountName)}`}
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
                                <p className="text-sm font-medium text-gray-400">Ngân hàng {BANK.bankName}</p>
                                <p className="text-xl font-black text-blue-400 uppercase tracking-wide">{BANK.accountName}</p>
                                <div className="flex items-center justify-center gap-3">
                                    <p className="text-lg font-bold text-white tracking-widest bg-white/10 px-3 py-1 rounded-lg">{BANK.accountNo}</p>
                                    <button onClick={() => copyToClipboard(BANK.accountNo)} className="text-blue-400 hover:text-white transition-colors bg-blue-500/10 p-2 rounded-lg hover:bg-blue-500">
                                        <Copy size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right: Payment Instructions */}
                        <div className="space-y-6">

                            {/* Amount - MEGA SIZE */}
                            <div className="ui-card backdrop-blur-xl rounded-[32px] p-8 text-center shadow-lg relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-[50px] group-hover:bg-red-500/20 transition-all"></div>
                                <h3 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-widest">Số tiền cần chuyển</h3>
                                <div className="text-5xl md:text-6xl font-black text-red-500 tracking-tighter drop-shadow-lg flex flex-col items-center">
                                    {order.totalAmount.toLocaleString()}đ
                                    {hasChanges && (
                                        <span className="text-sm text-gray-400 mt-2">Dự kiến sau cập nhật: {calculateNewTotal().toLocaleString()}đ</span>
                                    )}
                                </div>
                                <p className="text-red-400 text-xs font-bold mt-2 uppercase tracking-wide">(Vui lòng chuyển chính xác)</p>
                            </div>

                            {hasChanges && order.status === 'PENDING' && (
                                <div className="bg-blue-600/10 border border-blue-500/30 rounded-[24px] p-4 text-sm text-gray-200">
                                    QR hiện tại đang theo <strong className="text-white">đơn cũ</strong>. Nếu bạn muốn áp dụng lựa chọn mới, hãy bấm <strong className="text-white">"Cập nhật đơn hàng"</strong> để lấy QR mới.
                                </div>
                            )}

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

                        </div>
                    </div>
                )}

                {/* Course List & Selection */}
                {order && (
                    <div className="mt-8 ui-card rounded-[32px] p-8 backdrop-blur-xl">
                        <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                            <h3 className="text-lg font-bold text-white uppercase tracking-wide">Khóa học trong đơn hàng</h3>
                            {hasChanges && (
                                <button
                                    onClick={handleUpdateOrder}
                                    className="ui-btn ui-btn-primary text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg flex items-center gap-2 transition-all hover:scale-105"
                                >
                                    <RefreshCw size={16} className={isUpdating ? "animate-spin" : ""} /> Cập nhật đơn hàng
                                </button>
                            )}
                        </div>

                        <div className="flex flex-col gap-3">
                            {order.courseIds.map((courseId, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => order.status === 'PENDING' && handleToggleCourse(courseId)}
                                    className={`
                                    flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer group
                                    ${selectedIds.includes(courseId)
                                            ? 'bg-blue-900/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                                            : 'bg-white/5 border-white/5 hover:bg-white/10'}
                                    ${order.status !== 'PENDING' ? 'opacity-50 pointer-events-none' : ''}
                                `}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`
                                        w-6 h-6 rounded-lg flex items-center justify-center border transition-colors
                                        ${selectedIds.includes(courseId) ? 'bg-blue-600 border-blue-600' : 'border-gray-500 group-hover:border-white'}
                                    `}>
                                            {selectedIds.includes(courseId) && <CheckCheck size={14} className="text-white" />}
                                        </div>
                                        <span className="font-bold text-gray-200">{courseTitleMap[courseId] || courseId}</span>
                                    </div>

                                    {selectedIds.includes(courseId) && (
                                        <span className="text-xs font-bold bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full">
                                            Đã chọn
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>

                        {order.status === 'PENDING' && (
                            <p className="text-center text-gray-500 text-sm mt-6">
                                * Bạn có thể bỏ chọn các khóa học không muốn mua để giảm số tiền thanh toán. Nhớ ấn "Cập nhật đơn hàng" để lấy mã QR mới.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
