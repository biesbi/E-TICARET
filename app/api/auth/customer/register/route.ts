import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { hashPassword, generateToken } from '@/lib/auth';
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rateLimit';

const dbPath = path.join(process.cwd(), 'lib', 'data', 'db.json');

async function readDB() {
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
}

async function writeDB(data: any) {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function POST(request: Request) {
    // Rate limiting (Sıkı limit uyguluyoruz)
    const rateLimitResult = rateLimitMiddleware(request, rateLimitConfigs.strict);
    if (!rateLimitResult.allowed) {
        return NextResponse.json(
            { error: 'Çok fazla deneme. Lütfen daha sonra tekrar deneyin.' },
            { status: 429, headers: rateLimitResult.headers }
        );
    }

    try {
        const { name, email, password } = await request.json();

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Lütfen tüm alanları doldurun.' }, { status: 400 });
        }

        const db = await readDB();

        // Email kontrolü
        if (db.users?.some((u: any) => u.email === email)) {
            return NextResponse.json({ error: 'Bu e-posta adresi zaten kullanımda.' }, { status: 400 });
        }

        const hashedPassword = await hashPassword(password);
        const newUser = {
            id: `USR-${Date.now()}`,
            name,
            email,
            password: hashedPassword,
            role: 'customer',
            createdAt: new Date().toISOString()
        };

        if (!db.users) db.users = [];
        db.users.push(newUser);
        await writeDB(db);

        // JWT Token oluştur
        const token = generateToken({
            userId: newUser.id,
            username: newUser.name,
            role: 'customer'
        });

        // Hassas bilgileri (şifre gibi) çıkartıp kullanıcı bilgisini dön
        const { password: _, ...userWithoutPassword } = newUser;

        return NextResponse.json({
            success: true,
            message: 'Kayıt başarılı!',
            token,
            user: userWithoutPassword
        }, { headers: rateLimitResult.headers });

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Kayıt sırasında bir hata oluştu.' }, { status: 500 });
    }
}
