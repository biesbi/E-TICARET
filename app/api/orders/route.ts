import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { sendOrderConfirmationEmail, sendNewOrderNotificationToAdmin, sendOrderStatusUpdateEmail } from '@/lib/email';
import { CacheService, CacheKeys } from '@/lib/cache';
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rateLimit';

const dbPath = path.join(process.cwd(), 'lib', 'data', 'db.json');

async function readDB() {
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
}

async function writeDB(data: any) {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

// GET all orders (with cache)
export async function GET() {
    try {
        // Check cache first
        const cached = CacheService.get(CacheKeys.orders());
        if (cached) {
            return NextResponse.json({ orders: cached, cached: true });
        }

        const db = await readDB();
        const orders = db.orders || [];

        // Cache for 2 minutes
        CacheService.set(CacheKeys.orders(), orders, 120);

        return NextResponse.json({ orders, cached: false });
    } catch (error) {
        console.error('Error loading orders:', error);
        return NextResponse.json({ error: 'Failed to load orders' }, { status: 500 });
    }
}

// POST new order (with email notifications)
export async function POST(request: Request) {
    // Rate limiting
    const rateLimitResult = rateLimitMiddleware(request, rateLimitConfigs.normal);
    if (!rateLimitResult.allowed) {
        return NextResponse.json(
            { error: 'Çok fazla istek. Lütfen bekleyin.' },
            { status: 429, headers: rateLimitResult.headers }
        );
    }

    try {
        const orderData = await request.json();
        const db = await readDB();

        const newOrder = {
            id: `ORD-${Date.now()}`,
            ...orderData,
            status: orderData.status || 'pending',
            createdAt: new Date().toISOString(),
        };

        if (!db.orders) {
            db.orders = [];
        }

        db.orders.push(newOrder);
        await writeDB(db);

        // Invalidate cache
        CacheService.delete(CacheKeys.orders());

        // Send emails and wait for them to finish to ensure they are sent in serverless environments
        try {
            await Promise.all([
                sendOrderConfirmationEmail(
                    newOrder.customerEmail,
                    newOrder.id,
                    newOrder
                ),
                sendNewOrderNotificationToAdmin(
                    newOrder.id,
                    newOrder
                )
            ]);
            console.log('All order emails sent successfully');
        } catch (emailError) {
            // Log but don't fail the order if emails fail
            console.error('Email notification failed:', emailError);
        }

        return NextResponse.json(
            { success: true, order: newOrder },
            { headers: rateLimitResult.headers }
        );
    } catch (error) {
        console.error('Error creating order:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}

// PUT update order status (with email notification)
export async function PUT(request: Request) {
    try {
        const { id, status, trackingNumber } = await request.json();
        const db = await readDB();

        const index = db.orders?.findIndex((o: any) => o.id === id);
        if (index === -1 || index === undefined) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const oldStatus = db.orders[index].status;
        db.orders[index].status = status;

        if (trackingNumber) {
            db.orders[index].trackingNumber = trackingNumber;
        }

        db.orders[index].updatedAt = new Date().toISOString();
        await writeDB(db);

        // Invalidate cache
        CacheService.delete(CacheKeys.orders());
        CacheService.delete(CacheKeys.order(id));

        // Send status update email if status changed
        if (oldStatus !== status) {
            try {
                await sendOrderStatusUpdateEmail(
                    db.orders[index].customerEmail,
                    id,
                    status,
                    trackingNumber
                );
            } catch (emailError) {
                console.error('Status update email failed:', emailError);
            }
        }

        return NextResponse.json({ success: true, order: db.orders[index] });
    } catch (error) {
        console.error('Error updating order:', error);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }
}
