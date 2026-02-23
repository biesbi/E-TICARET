
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export async function GET() {
    try {
        const db = getDB();
        return NextResponse.json({ coupons: db.coupons || [] });
    } catch (error) {
        return NextResponse.json({ error: 'Kuponlar yüklenemedi' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const coupon = await request.json();
        const db = getDB();
        if (!db.coupons) db.coupons = [];

        // Basic validation
        if (!coupon.code || !coupon.type || !coupon.discount || !coupon.expiry) {
            return NextResponse.json({ error: 'Tüm alanları doldurun' }, { status: 400 });
        }

        const newCoupon = {
            id: `CPN-${Date.now()}`,
            ...coupon,
            code: coupon.code.toUpperCase(), // Normalize code
            active: coupon.active ?? true,
            createdAt: new Date().toISOString()
        };

        db.coupons.push(newCoupon);
        saveDB(db);

        return NextResponse.json({ success: true, coupon: newCoupon });
    } catch (error) {
        return NextResponse.json({ error: 'Kupon oluşturulamadı' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const updatedCoupon = await request.json();
        const db = getDB();

        if (!db.coupons) return NextResponse.json({ error: 'Kupon bulunamadı' }, { status: 404 });

        const index = db.coupons.findIndex((c: any) => c.id === updatedCoupon.id);
        if (index === -1) {
            return NextResponse.json({ error: 'Kupon bulunamadı' }, { status: 404 });
        }

        db.coupons[index] = {
            ...db.coupons[index],
            ...updatedCoupon,
            code: updatedCoupon.code?.toUpperCase() || db.coupons[index].code
        };

        saveDB(db);
        return NextResponse.json({ success: true, coupon: db.coupons[index] });
    } catch (error) {
        return NextResponse.json({ error: 'Kupon güncellenemedi' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { id } = await request.json();
        const db = getDB();

        if (!db.coupons) return NextResponse.json({ success: false });

        db.coupons = db.coupons.filter((c: any) => c.id !== id);
        saveDB(db);

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Kupon silinemedi' }, { status: 500 });
    }
}
