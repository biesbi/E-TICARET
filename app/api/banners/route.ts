import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const dbPath = path.join(process.cwd(), 'lib', 'data', 'db.json');

async function readDB() {
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
}

async function writeDB(data: any) {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET() {
    try {
        const db = await readDB();
        return NextResponse.json({ banners: db.banners || [] });
    } catch (error) {
        return NextResponse.json({ error: 'Bannerlar yüklenemedi' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const banner = await request.json();
        const db = await readDB();
        if (!db.banners) db.banners = [];

        const newBanner = {
            id: `bnr-${Date.now()}`,
            ...banner,
            createdAt: new Date().toISOString()
        };

        db.banners.push(newBanner);
        await writeDB(db);

        return NextResponse.json({ success: true, banner: newBanner });
    } catch (error) {
        return NextResponse.json({ error: 'Banner oluşturulamadı' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { id } = await request.json();
        const db = await readDB();

        if (!db.banners) return NextResponse.json({ success: false });

        db.banners = db.banners.filter((b: any) => b.id !== id);
        await writeDB(db);

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Banner silinemedi' }, { status: 500 });
    }
}
