
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'db.json');

function seedOrders() {
    try {
        console.log("Reading DB from:", DB_PATH);
        const rawData = fs.readFileSync(DB_PATH, 'utf-8');
        const db = JSON.parse(rawData);

        // Pre-defined products (assuming they exist from previous seed, otherwise fallback)
        const products = db.products || [];
        const p1 = products.find(p => p.id === 'PROD-001') || products[0];
        const p2 = products.find(p => p.id === 'PROD-002') || products[1] || p1;

        if (!p1) {
            console.error("No products found to create orders with!");
            return;
        }

        console.log("Creating Logical Orders...");

        const orders = [
            {
                id: "ORD-2026-001",
                orderNumber: 1007,
                userId: "USR-1770670265391",
                fullName: "Samet Baran",
                email: "sdasd@hotmail.com",
                phone: "0532 123 45 67",
                address: "Cumhuriyet Mah. Çınar Sok. No:5 D:2",
                city: "İstanbul",
                district: "Kadıköy",
                companyName: "",
                isGuest: false,
                status: "DELIVERED",
                paymentMethod: "credit_card",
                items: [
                    {
                        productId: p1.id,
                        name: p1.name,
                        price: p1.price,
                        quantity: 2,
                        lineTotal: p1.price * 2,
                        image: p1.image
                    },
                    {
                        productId: p2.id,
                        name: p2.name,
                        price: p2.price,
                        quantity: 1,
                        lineTotal: p2.price,
                        image: p2.image
                    }
                ],
                totalAmount: (p1.price * 2) + p2.price,
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
                updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                shippingCarrier: "Yurtiçi Kargo",
                trackingNumber: "KB-42354321"
            },
            {
                id: "ORD-2026-002",
                orderNumber: 1008,
                userId: null,
                fullName: "Ahmet Veli",
                email: "ahmet.veli@example.com",
                phone: "0544 987 65 43",
                address: "Mimar Sinan Mah. Ata Cad. Yeşil Apt. No:12",
                city: "Ankara",
                companyName: "Veli Ticaret",
                isGuest: true,
                status: "PROCESSING",
                paymentMethod: "bank_transfer",
                items: [
                    {
                        productId: p1.id,
                        name: p1.name,
                        price: p1.price,
                        quantity: 5,
                        lineTotal: p1.price * 5,
                        image: p1.image
                    }
                ],
                totalAmount: p1.price * 5,
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
                updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: "ORD-2026-003",
                orderNumber: 1009,
                userId: "USR-1770889546834",
                fullName: "Ayşe Yılmaz",
                email: "bsametbaran@hotmail.com", // Keeping realistic to user's data
                phone: "0533 111 22 33",
                address: "Güzelyalı Mah. Sahil Yolu No:45",
                city: "İzmir",
                companyName: "",
                isGuest: false,
                status: "SHIPPED",
                paymentMethod: "credit_card",
                items: [
                    {
                        productId: p2.id,
                        name: p2.name,
                        price: p2.price,
                        quantity: 3,
                        lineTotal: p2.price * 3,
                        image: p2.image
                    }
                ],
                totalAmount: p2.price * 3,
                createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
                updatedAt: new Date().toISOString(),
                shippingCarrier: "Aras Kargo",
                trackingNumber: "AR-99887766"
            },
            {
                id: "ORD-2026-004",
                orderNumber: 1010,
                userId: null,
                fullName: "Mehmet Demir",
                email: "mehmet.demir@test.com",
                phone: "0555 555 55 55",
                address: "Sanayi Mah. 1. Cadde No:1",
                city: "Bursa",
                companyName: "",
                isGuest: true,
                status: "PENDING_PAYMENT",
                paymentMethod: "bank_transfer",
                items: [
                    {
                        productId: p1.id,
                        name: p1.name,
                        price: p1.price,
                        quantity: 1,
                        lineTotal: p1.price,
                        image: p1.image
                    }
                ],
                totalAmount: p1.price,
                createdAt: new Date().toISOString(), // Just now
                updatedAt: new Date().toISOString()
            },
            {
                id: "ORD-2026-005",
                orderNumber: 1011,
                userId: "USR-1770670265391",
                fullName: "Samet Baran",
                email: "sdasd@hotmail.com",
                phone: "0532 123 45 67",
                address: "Hatalı Adres Denemesi Mah.",
                city: "İstanbul",
                companyName: "",
                isGuest: false,
                status: "CANCELLED",
                paymentMethod: "credit_card",
                items: [
                    {
                        productId: p2.id,
                        name: p2.name,
                        price: p2.price,
                        quantity: 10,
                        lineTotal: p2.price * 10,
                        image: p2.image
                    }
                ],
                totalAmount: p2.price * 10,
                createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
                updatedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];

        db.orders = orders;

        fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
        console.log("Database Orders successfully updated with realistic data!");

    } catch (e) {
        console.error("Order seeding failed:", e);
    }
}

seedOrders();
