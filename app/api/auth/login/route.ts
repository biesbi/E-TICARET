import { NextResponse } from 'next/server';
import { getDB } from '@/lib/persistence';
import { comparePassword, generateToken } from '@/lib/auth';
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rateLimit';

export async function POST(request: Request) {
    const rateLimitResult = rateLimitMiddleware(request, rateLimitConfigs.strict);
    if (!rateLimitResult.allowed) {
        return NextResponse.json(
            { error: 'Çok fazla istek. Lütfen daha sonra tekrar deneyin.' },
            { status: 429, headers: rateLimitResult.headers }
        );
    }

    try {
        const { username, email, password } = await request.json();
        const loginId = (username || email || '').toLowerCase().trim();

        if (!loginId || !password) {
            return NextResponse.json({ error: 'Giriş bilgileri eksik.' }, { status: 400 });
        }

        const db = getDB();
        let authenticatedUser = null;

        // 1. Admin Kontrolü
        if (db.admin && (db.admin.username.toLowerCase() === loginId || loginId === 'admin')) {
            const isMatch = await comparePassword(password.trim(), db.admin.password);
            if (isMatch) {
                authenticatedUser = {
                    id: 'admin_id',
                    username: db.admin.username,
                    name: 'Yönetici',
                    role: 'admin'
                };
            }
        }

        // 2. Normal Kullanıcı Kontrolü (Admin değilse veya şifre uymadıysa)
        if (!authenticatedUser && db.users) {
            const user = db.users.find((u: any) => u.email.toLowerCase() === loginId || u.username?.toLowerCase() === loginId);
            if (user) {
                const isMatch = await comparePassword(password.trim(), user.password);
                if (isMatch) {
                    authenticatedUser = {
                        id: user.id,
                        username: user.email,
                        name: user.name,
                        role: user.role || 'user'
                    };
                }
            }
        }

        if (authenticatedUser) {
            const token = generateToken({
                username: authenticatedUser.username,
                role: authenticatedUser.role,
                userId: authenticatedUser.id
            });

            const response = NextResponse.json({
                success: true,
                user: {
                    id: authenticatedUser.id,
                    name: authenticatedUser.name,
                    role: authenticatedUser.role
                },
                token
            });

            // Rolüne göre çerez adını ayarla
            const cookieName = authenticatedUser.role === 'admin' ? 'admin_token' : 'user_token';

            response.cookies.set(cookieName, token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 60 * 60 * 24 * 7
            });

            return response;
        }

        return NextResponse.json({ error: 'Kullanıcı adı veya şifre hatalı' }, { status: 401 });
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Giriş sırasında hata oluştu' }, { status: 500 });
    }
}
