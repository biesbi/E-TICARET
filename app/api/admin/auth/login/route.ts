
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        const ENV_ADMIN_EMAIL = process.env.ADMIN_EMAIL;
        const ENV_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
        const ENV_ADMIN_SECRET = process.env.ADMIN_SECRET || 'secret_token_123';

        if (email === ENV_ADMIN_EMAIL && password === ENV_ADMIN_PASSWORD) {
            // Cookie Set Et (Server Side)
            (await cookies()).set({
                name: 'admin_session',
                value: ENV_ADMIN_SECRET,
                httpOnly: true,
                path: '/',
                secure: process.env.NODE_ENV === 'production',
                maxAge: 60 * 60 * 24 // 1 Gün
            });

            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'E-posta veya şifre hatalı' }, { status: 401 });
    } catch (error) {
        return NextResponse.json({ error: 'Giriş işlemi başarısız' }, { status: 500 });
    }
}
