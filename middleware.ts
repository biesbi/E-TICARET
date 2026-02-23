
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTokenEdge } from '@/lib/auth';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const method = request.method;

    // 1. Admin API & UI routes protection
    if (pathname.startsWith('/api/admin') || (pathname.startsWith('/admin') && pathname !== '/admin')) {
        const adminToken = request.cookies.get('admin_token')?.value;
        const payload = adminToken ? await verifyTokenEdge(adminToken) : null;

        if (!payload || payload.role !== 'admin') {
            if (pathname.startsWith('/api/')) {
                return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
            }
            const url = request.nextUrl.clone();
            url.pathname = '/admin';
            return NextResponse.redirect(url);
        }
    }

    // 2. Sensitive Public APIs protection (Only block POST/PUT/DELETE)
    const sensitivePublicApis = ['/api/products', '/api/orders'];
    if (sensitivePublicApis.some(api => pathname.startsWith(api)) && method !== 'GET') {
        const adminToken = request.cookies.get('admin_token')?.value;
        const payload = adminToken ? await verifyTokenEdge(adminToken) : null;

        if (!payload || payload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized mutation' }, { status: 401 });
        }
    }

    // 3. User Specific routes protection
    if (pathname.startsWith('/api/orders/user') || pathname.startsWith('/api/profile') || pathname.startsWith('/profile')) {
        const userToken = request.cookies.get('user_token')?.value || request.cookies.get('admin_token')?.value;
        const payload = userToken ? await verifyTokenEdge(userToken) : null;

        if (!payload) {
            if (pathname.startsWith('/api/')) {
                return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
            }
            const url = request.nextUrl.clone();
            url.pathname = '/login';
            return NextResponse.redirect(url);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/admin/:path*',
        '/api/admin/:path*',
        '/api/products/:path*',
        '/api/orders/:path*',
        '/api/orders/user/:path*',
        '/api/profile/:path*',
        '/profile/:path*',
    ],
};
