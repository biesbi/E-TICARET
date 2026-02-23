import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { comparePassword, generateToken } from '@/lib/auth';
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rateLimit';

const dbPath = path.join(process.cwd(), 'lib', 'data', 'db.json');

async function readDB() {
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
}

export async function POST(request: Request) {
    // Rate limiting
    const rateLimitResult = rateLimitMiddleware(request, rateLimitConfigs.strict);
    if (!rateLimitResult.allowed) {
        return NextResponse.json(
            { error: 'Çok fazla giriş denemesi. Lütfen bekleyin.' },
            { status: 429, headers: rateLimitResult.headers }
        );
    }

    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'E-posta ve şifre gereklidir.' }, { status: 400 });
        }

        const db = await readDB();
        const user = db.users?.find((u: any) => u.email === email);

        if (!user) {
            return NextResponse.json({ error: 'E-posta veya şifre hatalı.' }, { status: 401 });
        }

        const isPasswordMatch = await comparePassword(password, user.password);
        if (!isPasswordMatch) {
            return NextResponse.json({ error: 'E-posta veya şifre hatalı.' }, { status: 401 });
        }

        // JWT Token
        const token = generateToken({
            userId: user.id,
            username: user.name,
            role: 'customer'
        });

        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json({
            success: true,
            message: 'Giriş başarılı!',
            token,
            user: userWithoutPassword
        }, { headers: rateLimitResult.headers });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Giriş sırasında bir hata oluştu.' }, { status: 500 });
    }
}
