
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export async function PUT(req: Request) {
    try {
        const { id, bom } = await req.json();
        const db = getDB();

        const index = db.products.findIndex((p: any) => p.id === id);
        if (index === -1) return NextResponse.json({ error: 'Ürün bulunamadı' }, { status: 404 });

        db.products[index].bom = bom;

        saveDB(db);
        return NextResponse.json({ success: true, product: db.products[index] });
    } catch (e) {
        return NextResponse.json({ error: 'Reçete güncellenemedi' }, { status: 500 });
    }
}
