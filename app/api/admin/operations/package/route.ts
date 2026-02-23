
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';

export async function POST(req: Request) {
    try {
        const { productId, quantity } = await req.json();
        const db = getDB();

        const productIndex = db.products.findIndex((p: any) => p.id === productId);
        if (productIndex === -1) return NextResponse.json({ error: 'Ürün bulunamadı' }, { status: 404 });

        const product = db.products[productIndex];

        // 1. Reçete Kontrolü
        if (!product.bom || product.bom.length === 0) {
            return NextResponse.json({ error: 'Bu ürünün paketleme reçetesi (BOM) tanımlanmamış.' }, { status: 400 });
        }

        // 2. Malzeme Stok Kontrolü
        for (const bomItem of product.bom) {
            const material = db.materials.find((m: any) => m.id === bomItem.materialId);
            if (!material) {
                return NextResponse.json({ error: `Reçetedeki malzeme eksik: ${bomItem.materialId}` }, { status: 400 });
            }
            if (material.stock < (bomItem.quantity * quantity)) {
                return NextResponse.json({
                    error: `Yetersiz hammadde: ${material.name}. Gereken: ${bomItem.quantity * quantity} ${material.unit}, Mevcut: ${material.stock} ${material.unit}`
                }, { status: 400 });
            }
        }

        // 3. Stoktan Düş ve Ürüne Ekle
        product.bom.forEach((bomItem: any) => {
            const material = db.materials.find((m: any) => m.id === bomItem.materialId);
            material.stock -= (bomItem.quantity * quantity);
        });

        // Ürün stoğunu güncelle
        db.products[productIndex].stock = (Number(db.products[productIndex].stock) || 0) + Number(quantity);

        // 4. Kayıt
        saveDB(db);

        return NextResponse.json({
            success: true,
            message: `${quantity} adet ${product.name} başarıyla paketlendi ve stoklara eklendi.`,
            newStock: db.products[productIndex].stock
        });

    } catch (e) {
        return NextResponse.json({ error: 'Paketleme işlemi sırasında hata oluştu.' }, { status: 500 });
    }
}
