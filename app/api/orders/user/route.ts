import { NextResponse } from 'next/server';
import { getDB } from '@/lib/persistence';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('user_token')?.value;

        if (!token) {
            return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || !payload.userId) {
            return NextResponse.json({ error: 'Geçersiz token' }, { status: 401 });
        }

        const db = getDB();
        if (!db.orders) return NextResponse.json([]);

        // Kullanıcının siparişlerini bul (email veya name eşleşmesi ile - checkout logiğine bağlı)
        // Checkout API'sini kontrol etmeliyim nasıl kaydediyor.
        // Genelde register olmuş kullanıcı ise userId eklenmeliydi.

        const userOrders = db.orders.filter((o: any) =>
            (o.userId && payload.userId && o.userId === payload.userId) ||
            (o.email?.toLowerCase() === payload.username?.toLowerCase())
        );

        return NextResponse.json(userOrders);
    } catch (error) {
        return NextResponse.json({ error: 'Siparişler getirilemedi' }, { status: 500 });
    }
}
