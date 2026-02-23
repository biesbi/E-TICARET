import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export async function GET() {
    const db = getDB();
    const settings = db.settings || {
        siteName: "biesbifındık",
        categories: [
            { id: 'all', name: 'Tümü' },
            { id: 'syrli', name: 'Sürlü' },
            { id: 'kabuklu', name: 'Kabuklu' },
            { id: 'ic', name: 'İç Fındık' },
            { id: 'kavrulmush', name: 'Kavrulmuş' },
            { id: 'ezme', name: 'Ezme' }
        ],
        materialTypes: ["Gıda", "Paketleme", "Hammadde"],
        materialKinds: ["Organik", "Standart", "Premium"],
        units: ["kg", "Adet", "Metre", "Litre", "Paket"],
        variants: ["Standart", "Kırmızı", "Mavi", "Büyük", "Küçük"]
    };
    return NextResponse.json(settings);
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const db = getDB();
        db.settings = { ...(db.settings || {}), ...body };
        saveDB(db);
        return NextResponse.json(db.settings);
    } catch (e) {
        return NextResponse.json({ error: 'Ayarlar güncellenemedi' }, { status: 500 });
    }
}
