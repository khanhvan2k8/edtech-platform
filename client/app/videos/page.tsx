import Link from 'next/link';
import { Video, ArrowLeft } from 'lucide-react';

export default function VideosPage() {
    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-4 lg:pl-64">
            <div className="bg-gray-900 border border-white/10 p-12 rounded-[40px] text-center max-w-lg shadow-2xl">
                <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-500">
                    <Video size={48} />
                </div>
                <h1 className="text-3xl font-black mb-4">Video Bài Giảng</h1>
                <p className="text-gray-400 mb-8">Tính năng này đang được phát triển. Hàng trăm video bài giảng chất lượng cao sẽ sớm ra mắt!</p>
                <Link href="/" className="inline-flex items-center gap-2 px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors">
                    <ArrowLeft size={20} /> Quay lại trang chủ
                </Link>
            </div>
        </div>
    );
}
