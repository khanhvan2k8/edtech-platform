import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Lấy mã quốc gia từ header của Vercel (chỉ hoạt động khi deploy lên Vercel)
    const country = (request as NextRequest & { geo?: { country?: string } }).geo?.country || 'VN'; // Mặc định là VN nếu chạy localhost

    // Danh sách các quốc gia được phép (VN = Vietnam)
    const allowedCountries = ['VN'];

    // Nếu IP không phải từ Việt Nam
    if (!allowedCountries.includes(country)) {
        // Trả về response 403 Forbidden
        return new NextResponse(
            JSON.stringify({
                error: 'Access Denied',
                message: 'This website is only available in Vietnam.',
                yourCountry: country
            }),
            {
                status: 403,
                headers: { 'content-type': 'application/json' }
            }
        );
    }

    // Nếu hợp lệ, cho phép request đi tiếp
    return NextResponse.next();
}

// Cấu hình matcher để middleware chỉ chạy trên các route cần thiết
export const config = {
    matcher: [
        /*
         * Match tất cả request paths ngoại trừ:
         * 1. /api/ (backend routes)
         * 2. /_next/ (Next.js internal)
         * 3. /static (public files)
         * 4. Các file ảnh, icon, ...
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
