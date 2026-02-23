
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const search = searchParams.get('search');
        const status = searchParams.get('status');

        const db = getDB();
        let orders = db.orders || [];

        // Search
        if (search) {
            const query = search.toLowerCase();
            orders = orders.filter((o: any) =>
                o.orderNumber.toString().includes(query) ||
                o.fullName.toLowerCase().includes(query) ||
                o.email.toLowerCase().includes(query)
            );
        }

        // Status Filter
        if (status && status !== 'ALL') {
            orders = orders.filter((o: any) => o.status === status);
        }

        const total = orders.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const paginatedOrders = orders.slice(startIndex, startIndex + limit);

        return NextResponse.json({
            orders: paginatedOrders,
            total,
            page,
            totalPages,
            success: true
        });
    } catch (e) {
        return NextResponse.json({ error: 'Siparişler Okunamadı' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const { id, status, trackingNumber, shippingCarrier } = await req.json();
        const db = getDB();

        const orderIndex = db.orders.findIndex((o: any) => o.id === id);
        if (orderIndex === -1) {
            return NextResponse.json({ error: 'Sipariş bulunamadı' }, { status: 404 });
        }

        const oldStatus = db.orders[orderIndex].status;
        db.orders[orderIndex].status = status;

        // Stock Return Logic
        if (status === 'CANCELLED' && oldStatus !== 'CANCELLED') {
            // Return stock if cancelled
            for (const item of db.orders[orderIndex].items) {
                const productIndex = db.products.findIndex((p: any) => p.id === item.productId);
                if (productIndex !== -1) {
                    db.products[productIndex].stock += item.quantity;
                }
            }
        } else if (oldStatus === 'CANCELLED' && status !== 'CANCELLED') {
            // Re-subtract stock if un-cancelled
            for (const item of db.orders[orderIndex].items) {
                const productIndex = db.products.findIndex((p: any) => p.id === item.productId);
                if (productIndex !== -1) {
                    db.products[productIndex].stock -= item.quantity;
                }
            }
        }

        if (status === 'SHIPPED') {
            if (trackingNumber) db.orders[orderIndex].trackingNumber = trackingNumber;
            if (shippingCarrier) db.orders[orderIndex].shippingCarrier = shippingCarrier;
        }

        // 3. Status Email Bildirimi (Opsiyonel: Hata siparişi bozmasın)
        if (status !== oldStatus) {
            try {
                const { sendOrderStatusUpdateEmail } = await import('@/lib/email');
                await sendOrderStatusUpdateEmail(
                    db.orders[orderIndex].email,
                    db.orders[orderIndex].orderNumber.toString(),
                    status,
                    trackingNumber || db.orders[orderIndex].trackingNumber,
                    shippingCarrier || db.orders[orderIndex].shippingCarrier
                );
            } catch (emailErr) {
                console.error('Status Email Error:', emailErr);
            }
        }

        saveDB(db);
        return NextResponse.json({ success: true, order: db.orders[orderIndex] });
    } catch (e) {
        return NextResponse.json({ error: 'Sipariş Güncellenemedi' }, { status: 500 });
    }
}
