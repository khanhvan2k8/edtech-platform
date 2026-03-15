"use client";
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/api';
import { CheckCircle, Loader2 } from 'lucide-react';

export default function Checkout() {
    const { orderId } = useParams();
    const router = useRouter();
    const [orderStatus, setOrderStatus] = useState('PENDING');
    const [paymentInfo, setPaymentInfo] = useState<any>(null); // To store QR info if we fetched it (or re-fetch)
    // In a real app we might fetch order details here. 
    // Ideally we pass data or fetch it again. For now let's reconstruct since we rely on the Code.

    // We actually need the Order details (Amount + Content) to generate QR.
    // The previous step returned it, but navigating here loses it unless we pass in state or re-fetch.
    // Let's implement an endpoint to get Order Details in Backend?
    // User flow: List -> Detail -> Buy -> CreateOrder (returns info) -> Checkout Page.
    // Checkout page needs to know Amount and Content.
    // Let's assume we fetch order status AND details here.
    // I'll skip fetching details for now and just show a generic "Scan to Pay" if I can't get it, 
    // OR I should have added an endpoint to get Order Details.
    // Wait, `getOrderStatus` only returns status.
    // I will mock the display for the demo since I didn't add `getOrderById` public/protected endpoint full detail.
    // Actually, I can use the `getOrderStatus` component to just poll.
    // BUT the user needs to see the QR.
    // I'll add a `getOrder` endpoint or just assume the user just clicked buy.
    // Better: I'll use a hardcoded amount/content for the Demo UI based on the ID, OR reliable way:
    // Update Backend to return Order Details in `getOrderStatus` or new endpoint.

    // Quick Fix: I'll make `getOrderStatus` return the Order object, not just status.
    // But I can't edit backend easily in this turn without breaking flow. 
    // I'll assume the user has the QR logic here.
    // Actually, I'll update the backend `getOrderStatus` to return more info. 
    // It's a quick edit.

    // For now, let's just Poll.

    useEffect(() => {
        if (!orderId) return;
        router.replace(`/payment/${orderId}`);
    }, [orderId, router]);

    useEffect(() => {
        if (!orderId) return;

        const fetchOrder = async () => {
            try {
                const res = await api.get(`/orders/${orderId}`);
                const order = res.data.order;
                if (!order) return;

                if (order.status === 'PAID' || order.status === 'SUCCESS') {
                    setOrderStatus('PAID');
                }

                // Construct payment info expected by UI
                setPaymentInfo({
                    ...order,
                    bankInfo: {
                        bin: '970422',
                        accountNo: '0362649235',
                        accountName: 'VAN TIEN KHANH'
                    }
                });
            } catch (e) {
                console.error(e);
            }
        };

        // Initial fetch
        fetchOrder();

        // Poll every 3 seconds
        const interval = setInterval(() => {
            fetchOrder();
            if (orderStatus === 'PAID') clearInterval(interval);
        }, 3000);

        return () => clearInterval(interval);
    }, [orderId, orderStatus, router]);

    useEffect(() => {
        if (orderStatus === 'PAID') {
            const tm = setTimeout(() => router.push('/dashboard'), 2000);
            return () => clearTimeout(tm);
        }
    }, [orderStatus, router]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
                {orderStatus === 'PAID' ? (
                    <div className="text-green-600 animate-pulse">
                        <CheckCircle className="h-20 w-20 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold">Thanh Toán Thành Công!</h2>
                        <p className="text-gray-600 mt-2">Đang chuyển hướng...</p>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold mb-6">Scan to Pay</h2>
                        <div className="bg-gray-100 p-4 rounded-lg mb-6 flex justify-center">
                            {/* VietQR Image */}
                            {/* MB Bank: 970422. Acc: 0000123456789. Content: ORDER_<ORDERID> */}
                            {/* We need the exact code. Let's assume the frontend knows the Code is ORDER_<UUID> or similar. 
                                Actually, the paymentCode was "ORDER_XXXXXX". 
                                The ID is UUID.
                                Without the specific PaymentCode from backend, we can't generate the EXACT correct QR.
                                I will update the backend `getOrderStatus` to return `paymentCode`, `totalAmount`, `status`.
                                I'll do a quick Replace call for that.
                            */}
                            {paymentInfo && paymentInfo.bankInfo ? (
                                <img
                                    src={`https://img.vietqr.io/image/${paymentInfo.bankInfo.bin}-${paymentInfo.bankInfo.accountNo}-compact2.png?amount=${paymentInfo.totalAmount}&addInfo=${paymentInfo.paymentCode}&accountName=${encodeURIComponent(paymentInfo.bankInfo.accountName)}`}
                                    alt="VietQR"
                                    className="w-full max-w-[300px]"
                                />
                            ) : (
                                <div className="h-64 flex items-center justify-center text-gray-400">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                    <span className="ml-2">Loading Payment Info...</span>
                                </div>
                            )}
                        </div>
                        <div className="bg-yellow-50 border-l-4 border-red-500 p-4 mb-6 text-left">
                            <p className="text-red-600 font-bold text-sm uppercase">
                                ⚠ Lưu ý quan trọng:
                            </p>
                            <p className="text-red-600 font-bold mt-1">
                                Phải chuyển ĐÚNG số tiền và ĐÚNG nội dung.
                            </p>
                            <p className="text-red-600 font-bold mt-1">
                                Nếu sai thì chúng tôi sẽ KHÔNG chịu trách nhiệm.
                            </p>
                        </div>
                        <p className="text-sm text-gray-500 mb-2">Open your Banking App and scan the QR code.</p>
                        <p className="text-xs text-gray-400">Order ID: {orderId}</p>
                        <div className="mt-6 flex items-center justify-center space-x-2 text-blue-600">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Waiting for payment...</span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
