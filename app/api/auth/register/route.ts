import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const { username, email, password, name } = await request.json();

        // Basit doğrulama
        if (!email || !password || !name) {
            return NextResponse.json(
                { error: 'Email, şifre ve ad gereklidir.' },
                { status: 400 }
            );
        }

        const db = getDB();
        if (!db.users) db.users = [];

        // E-posta kontrolü
        const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
        if (existingUser) {
            return NextResponse.json(
                { error: 'Bu e-posta adresi zaten kullanımda.' },
                { status: 400 }
            );
        }

        const hashedPassword = await hashPassword(password);
        const newUser = {
            id: `USR-${Date.now()}`,
            name,
            username: username || email,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'user',
            createdAt: new Date().toISOString()
        };

        db.users.push(newUser);
        saveDB(db);

        // JWT Token oluştur
        const token = generateToken({
            username: newUser.email,
            role: newUser.role,
            userId: newUser.id
        });

        const response = NextResponse.json({
            success: true,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            },
            token
        });

        // Çerezi ayarla
        response.cookies.set('user_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 7 gün
        });

        return response;
    } catch (error) {
        console.error('Kayıt hatası:', error);
        return NextResponse.json({ error: 'Kayıt sırasında bir hata oluştu.' }, { status: 500 });
    }
}
