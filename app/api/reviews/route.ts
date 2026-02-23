
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';
import { Review } from '@/lib/types';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');
        const db = getDB();
        let reviews = db.reviews || [];

        if (productId) {
            reviews = reviews.filter((r: Review) => r.productId === productId && r.status === 'approved');
        }

        return NextResponse.json({ reviews });
    } catch (error) {
        return NextResponse.json({ error: 'Yorumlar yüklenemedi' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const reviewData = await request.json();
        const db = getDB();

        if (!db.reviews) db.reviews = [];

        const newReview: Review = {
            id: `REV-${Date.now()}`,
            ...reviewData,
            status: 'approved', // Auto-approve for demo, can be changed to 'pending'
            createdAt: new Date().toISOString()
        };

        db.reviews.push(newReview);
        saveDB(db);

        return NextResponse.json({ success: true, review: newReview });
    } catch (error) {
        return NextResponse.json({ error: 'Yorum gönderilemedi' }, { status: 500 });
    }
}
