
import { NextResponse } from 'next/server';
import { getDB } from '@/lib/persistence';

export async function POST(req: Request) {
    try {
        const { code } = await req.json();
        const db = getDB();

        if (!db.coupons) {
            // Mock some coupons if not present
            db.coupons = [
                { code: 'BIESBI20', discount: 20, type: 'percentage', active: true },
                { code: 'FINDIK50', discount: 50, type: 'fixed', active: true }
            ];
        }

        const coupon = db.coupons.find((c: any) => c.code === code && c.active);

        if (!coupon) {
            return NextResponse.json({ error: 'Geçersiz veya süresi dolmuş kupon kodu!' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            discount: coupon.discount,
            type: coupon.type
        });

    } catch (error) {
        return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
    }
}
