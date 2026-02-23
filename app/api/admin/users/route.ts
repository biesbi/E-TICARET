
import { NextResponse } from 'next/server';
import { getDB } from '@/lib/persistence';

export async function GET() {
    try {
        const db = getDB();
        const users = db.users || [];
        const orders = db.orders || [];

        // Enrich user data with order count and total spend
        const enrichedUsers = users.map((user: any) => {
            const userOrders = orders.filter((o: any) => o.userId === user.id);
            const totalSpend = userOrders.reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0);

            // Try to find latest contact info from orders if not in user profile
            const lastOrder = userOrders.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

            return {
                id: user.id,
                name: user.name || user.fullName,
                email: user.email || user.username,
                role: user.role,
                createdAt: user.createdAt,
                ordersCount: userOrders.length,
                totalSpend: totalSpend,
                phone: user.phone || lastOrder?.phone || '-',
                address: user.address || (lastOrder ? `${lastOrder.address}, ${lastOrder.city}` : '-'),
                city: user.city || lastOrder?.city || '-'
            };
        });

        return NextResponse.json({ users: enrichedUsers });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}
