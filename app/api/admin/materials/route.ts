
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';
import { z } from 'zod'; // Ensure zod is installed or use custom validation if not available

// Schema for Material Validation (Internal Test Logic)
const materialSchema = z.object({
    name: z.string().min(2, "Malzeme adı en az 2 karakter olmalı"),
    unit: z.string().optional(),
    type: z.string().optional(),
    category: z.string().optional(),
    variant: z.string().optional(),
    smartCode: z.string().optional(),
    stock: z.number().optional(),
    minStock: z.number().optional(),
    cost: z.number().optional(),
    id: z.string().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional()
});

export async function GET() {
    try {
        const db = getDB();
        return NextResponse.json({ materials: db.materials || [], success: true });
    } catch (e) {
        return NextResponse.json({ error: 'Malzemeler yüklenemedi' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // Basic validation
        if (!body.name) {
            return NextResponse.json({ error: 'Malzeme adı zorunludur' }, { status: 400 });
        }

        const db = getDB();

        // Check for duplicate name
        if (db.materials?.some((m: any) => m.name.toLowerCase() === body.name.toLowerCase())) {
            // Allow duplicates for now or just warn? Let's strictly disallow exact name duplicates to avoid confusion
            return NextResponse.json({ error: 'Bu isimde bir malzeme zaten mevcut.' }, { status: 409 });
        }

        const newMaterial = {
            id: `MAT-${Date.now()}`,
            name: body.name,
            unit: body.unit || 'Adet',
            stock: Number(body.stock) || 0,
            minStock: Number(body.minStock) || 0,
            cost: Number(body.cost) || 0,
            type: body.type || '',
            category: body.category || '',
            variant: body.variant || '',
            smartCode: body.smartCode || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (!db.materials) db.materials = [];
        db.materials.push(newMaterial);

        saveDB(db);
        return NextResponse.json({ material: newMaterial, success: true });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Malzeme eklenemedi' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const body = await req.json();

        if (!body.id) {
            return NextResponse.json({ error: 'ID gereklidir' }, { status: 400 });
        }

        const db = getDB();
        const index = db.materials.findIndex((m: any) => m.id === body.id);

        if (index === -1) {
            return NextResponse.json({ error: 'Malzeme bulunamadı' }, { status: 404 });
        }

        const existingMaterial = db.materials[index];
        const updatedMaterial = {
            ...existingMaterial,
            name: body.name || existingMaterial.name,
            unit: body.unit || existingMaterial.unit,
            stock: body.stock !== undefined ? Number(body.stock) : existingMaterial.stock,
            minStock: body.minStock !== undefined ? Number(body.minStock) : existingMaterial.minStock,
            cost: body.cost !== undefined ? Number(body.cost) : existingMaterial.cost,
            type: body.type !== undefined ? body.type : existingMaterial.type,
            category: body.category !== undefined ? body.category : existingMaterial.category,
            variant: body.variant !== undefined ? body.variant : existingMaterial.variant,
            smartCode: body.smartCode !== undefined ? body.smartCode : existingMaterial.smartCode,
            updatedAt: new Date().toISOString()
        };

        db.materials[index] = updatedMaterial;
        saveDB(db);

        return NextResponse.json({ material: updatedMaterial, success: true });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Güncelleme başarısız' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'Silinecek ID belirtilmedi' }, { status: 400 });

        const db = getDB();

        // INTERNAL TEST: Check if material is used in any BOM (Data Integrity)
        const isUsed = db.products?.some((p: any) =>
            p.bom?.some((item: any) => item.materialId === id)
        );

        if (isUsed) {
            return NextResponse.json({
                error: 'Bu malzeme aktif reçetelerde kullanılıyor, silinemez. Önce reçeteden çıkarın.'
            }, { status: 409 });
        }

        db.materials = db.materials.filter((m: any) => m.id !== id);

        saveDB(db);
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: 'Malzeme silinemedi' }, { status: 500 });
    }
}
