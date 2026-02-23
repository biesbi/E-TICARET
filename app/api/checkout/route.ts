
import { NextResponse } from 'next/server';
import { getDB, saveDB } from '@/lib/persistence';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

// Checkout Validator (Guest)
const checkoutSchema = z.object({
    items: z.array(z.object({
        id: z.string(),
        quantity: z.number().min(1),
        variant: z.object({
            weight: z.string(),
            price: z.number(),
            stock: z.number()
        }).optional()
    })),
    fullName: z.string().min(2, "Ad Soyad en az 2 karakter olmalı"),
    email: z.string().email("Geçerli bir e-posta giriniz"),
    phone: z.string().min(10, "Telefon numarası en az 10 haneli olmalı"),
    address: z.string().min(5, "Adres en az 5 karakter olmalı"),
    city: z.string().min(2, "Şehir en az 2 karakter olmalı"),
    companyName: z.string().optional(),
    paymentMethod: z.enum(['credit_card', 'bank_transfer']),
    acceptedLegal: z.boolean().refine(val => val === true, "Sözleşme kabul edilmeli.")
});

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // Zod validation
        const validation = checkoutSchema.safeParse(body);

        if (!validation.success) {
            const errorMap = validation.error.flatten().fieldErrors;
            return NextResponse.json({ error: 'Validasyon Hatası', fieldErrors: errorMap }, { status: 400 });
        }

        const data = validation.data;
        const db = getDB();

        // 1. Kullanıcı Kontrolü (Token al)
        const cookieStore = await cookies();
        const token = cookieStore.get('user_token')?.value || cookieStore.get('admin_token')?.value;
        let userId = null;
        let isGuest = true;

        if (token) {
            const payload = verifyToken(token);
            if (payload && payload.userId) {
                userId = payload.userId;
                isGuest = false;
            }
        }

        // Stok ve Ürün Kontrolü
        let totalAmount = 0;
        const orderItems = [];

        for (const item of data.items) {
            const product = db.products.find((p: any) => p.id === item.id);

            if (!product) {
                return NextResponse.json({
                    error: `Ürün bulunamadı (ID: ${item.id}). Lütfen sepetinizi güncelleyip tekrar deneyiniz.`,
                    notFoundId: item.id
                }, { status: 404 });
            }

            // Fiyat ve Stok belirleme
            let price = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
            let currentStock = product.stock;
            let variantName = '';

            if (item.variant) {
                const variant = (product.weightVariants || []).find((v: any) => v.weight === item.variant?.weight);
                if (!variant) {
                    return NextResponse.json({ error: `Geçersiz varyant: ${item.variant.weight}` }, { status: 400 });
                }
                price = variant.price;
                currentStock = variant.stock;
                variantName = variant.weight;
            }

            if (currentStock < item.quantity) {
                return NextResponse.json({ error: `Yetersiz stok: ${product.name} (${variantName || product.weight})` }, { status: 400 });
            }

            const linePrice = price * item.quantity;
            totalAmount += linePrice;

            orderItems.push({
                productId: product.id,
                name: product.name,
                price: price,
                quantity: item.quantity,
                variant: variantName,
                lineTotal: linePrice,
                image: product.image
            });
        }

        // Sipariş Oluştur
        const newOrder = {
            id: uuidv4(),
            orderNumber: 1000 + (db.orders ? db.orders.length : 0) + 1,
            userId: userId,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            address: data.address,
            city: data.city,
            companyName: data.companyName,
            isGuest: isGuest,
            status: 'PENDING_PAYMENT',
            paymentMethod: data.paymentMethod,
            items: orderItems,
            totalAmount: totalAmount,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // DB Güncelle (Ürün ve Malzeme Stok Düş)
        for (const item of orderItems) {
            const productIndex = db.products.findIndex((p: any) => p.id === item.productId);
            if (productIndex !== -1) {
                const product = db.products[productIndex];

                // 1. Bitmiş Ürün Stoğunu Düş
                if (item.variant) {
                    const vIndex = (product.weightVariants || []).findIndex((v: any) => v.weight === item.variant);
                    if (vIndex !== -1) {
                        db.products[productIndex].weightVariants[vIndex].stock -= item.quantity;
                    }
                } else {
                    db.products[productIndex].stock -= item.quantity;
                }

                // 2. ERP - Malzeme (Hammade) Stoğunu Düş (BOM Mantığı)
                if (product.bom && product.bom.length > 0) {
                    product.bom.forEach((bomItem: any) => {
                        const materialIndex = db.materials.findIndex((m: any) => m.id === bomItem.materialId);
                        if (materialIndex !== -1) {
                            const totalMaterialNeeded = bomItem.quantity * item.quantity;
                            db.materials[materialIndex].stock -= totalMaterialNeeded;
                        }
                    });
                }
            }
        }

        if (!db.orders) db.orders = [];
        db.orders.push(newOrder);

        saveDB(db);

        // 3. Email Bildirimlerini Gönder (Arka planda çalışması için await bekletmeyebiliriz ama güvenli olması için bekletiyoruz)
        try {
            const { sendOrderConfirmationEmail, sendNewOrderNotificationToAdmin } = await import('@/lib/email');

            // Müşteriye email gönder
            await sendOrderConfirmationEmail(data.email, newOrder.orderNumber.toString(), {
                items: orderItems.map(item => ({
                    product: { name: `${item.name}${item.variant ? ` (${item.variant})` : ''}`, price: item.price },
                    quantity: item.quantity
                })),
                total: totalAmount,
                customerName: data.fullName,
                address: data.address,
                city: data.city
            });

            // Admin'e bildirim gönder
            await sendNewOrderNotificationToAdmin(newOrder.orderNumber.toString(), {
                customerName: data.fullName,
                customerPhone: data.phone,
                total: totalAmount
            });
        } catch (emailError) {
            console.error('Email Bildirim Hatası:', emailError);
            // Email hatası siparişi iptal etmemeli, sadece logluyoruz.
        }

        return NextResponse.json({
            success: true,
            orderId: newOrder.id,
            message: 'Sipariş başarıyla oluşturuldu'
        });

    } catch (error: any) {
        console.error('Checkout Error:', error);
        return NextResponse.json({ error: 'Sunucu hatası: Sipariş oluşturulamadı.' }, { status: 500 });
    }
}
