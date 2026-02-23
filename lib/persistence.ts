
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'db.json');

// Veritabanını Oku
export function getDB() {
    try {
        if (!fs.existsSync(DB_PATH)) {
            // Varsayılan DB Oluştur (Eski Yapıya Uygun)
            console.log("Creating default DB at:", DB_PATH);
            const initialData = {
                products: [
                    {
                        id: "p1",
                        name: "Efsane Sürlü Fındık",
                        description: "Başiskele'nin en kaliteli fındıklarından özenle seçilmiş, tamamen doğal.",
                        price: 450,
                        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop",
                        category: "syrli",
                        weight: "1 kg",
                        stock: 50,
                        featured: true,
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: "p2",
                        name: "Doğal Çiğ İç Fındık",
                        description: "Başiskele topraklarından saf doğallık. Sağlıklı enerji kaynağı.",
                        price: 380,
                        image: "https://images.unsplash.com/photo-1615485925694-a039163d80b9?q=80&w=800&auto=format&fit=crop",
                        category: "cig",
                        weight: "500 gr",
                        stock: 100,
                        featured: true,
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: "p3",
                        name: "Çıtır Kavrulmuş Fındık",
                        description: "Tam kıvamında kavrulmuş, çıtırlığı ve aromasıyla çay saatlerinin vazgeçilmezi.",
                        price: 520,
                        image: "https://images.unsplash.com/photo-1602497673523-a537f075d9e5?q=80&w=800&auto=format&fit=crop",
                        category: "kavrulmush",
                        weight: "1 kg",
                        stock: 25,
                        featured: false,
                        createdAt: new Date().toISOString()
                    }
                ],
                orders: [],
                users: [],
                coupons: [
                    { id: 'c1', code: 'BIESBI20', discount: 20, type: 'percentage', active: true, expiry: '2026-12-31' },
                    { id: 'c2', code: 'FINDIK50', discount: 50, type: 'fixed', active: true, expiry: '2026-12-31' }
                ]
            };
            fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
            return initialData;
        }
        const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
        if (!fileContent.trim()) {
            return { products: [], orders: [] };
        }
        return JSON.parse(fileContent);
    } catch (e) {
        console.error("DB Error:", e);
        return { products: [], orders: [] };
    }
}

// Veritabanına Yaz
export function saveDB(data: any) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("Save DB Error:", e);
    }
}
