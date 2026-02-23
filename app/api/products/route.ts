
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export const dynamic = 'force-dynamic';

// GET products with pagination and filtering
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '100');
        const category = searchParams.get('category');
        const search = searchParams.get('search');

        const db = getDB();
        let products = db.products || [];

        // Filter by category
        if (category && category !== 'all') {
            products = products.filter((p: any) => p.category === category);
        }

        // Search
        if (search) {
            const query = search.toLowerCase();
            products = products.filter((p: any) =>
                p.name.toLowerCase().includes(query) ||
                p.description.toLowerCase().includes(query)
            );
        }

        const total = products.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const paginatedProducts = products.slice(startIndex, startIndex + limit);

        return NextResponse.json({
            products: paginatedProducts,
            total,
            page,
            totalPages,
            success: true
        });
    } catch (error) {
        console.error('Error loading products:', error);
        return NextResponse.json({ error: 'Failed to load products' }, { status: 500 });
    }
}

// POST new product
export async function POST(request: Request) {
    try {
        const product = await request.json();
        const db = getDB();

        const newProduct = {
            ...product,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
        };

        if (!db.products) db.products = [];
        db.products.push(newProduct);

        saveDB(db);

        return NextResponse.json({ success: true, product: newProduct });
    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
    }
}

// PUT update product
export async function PUT(request: Request) {
    try {
        const updatedProduct = await request.json();
        const db = getDB();

        const index = db.products.findIndex((p: any) => p.id === updatedProduct.id);
        if (index === -1) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        db.products[index] = {
            ...db.products[index],
            ...updatedProduct,
            updatedAt: new Date().toISOString()
        };

        saveDB(db);
        return NextResponse.json({ success: true, product: db.products[index] });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}

// DELETE product
export async function DELETE(request: Request) {
    try {
        const { id } = await request.json();
        const db = getDB();

        const initialLength = db.products.length;
        db.products = db.products.filter((p: any) => p.id !== id);

        if (db.products.length === initialLength) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        saveDB(db);
        return NextResponse.json({ success: true, message: 'Product deleted' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
    }
}
