import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export async function GET() {
    const db = getDB();
    const banners = db.banners || [];
    return NextResponse.json(banners.sort((a: any, b: any) => (a.order || 0) - (b.order || 0)));
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const db = getDB();
        if (!db.banners) db.banners = [];

        const newBanner = {
            id: `b-${Date.now()}`,
            ...body,
            order: db.banners.length + 1
        };

        db.banners.push(newBanner);
        saveDB(db);
        return NextResponse.json(newBanner);
    } catch (e) {
        return NextResponse.json({ error: 'Banner eklenemedi' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const db = getDB();

        if (body.reorder) {
            db.banners = body.reorder;
            saveDB(db);
            return NextResponse.json({ success: true });
        }

        const index = db.banners.findIndex((b: any) => b.id === body.id);

        if (index > -1) {
            db.banners[index] = { ...db.banners[index], ...body };
            saveDB(db);
            return NextResponse.json(db.banners[index]);
        }
        return NextResponse.json({ error: 'Banner bulunamadı' }, { status: 404 });
    } catch (e) {
        return NextResponse.json({ error: 'Banner güncellenemedi' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { id } = await request.json();
        const db = getDB();
        db.banners = db.banners.filter((b: any) => b.id !== id);
        saveDB(db);
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: 'Banner silinemedi' }, { status: 500 });
    }
}
