
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'db.json');

function seedData() {
    try {
        console.log("Reading DB from:", DB_PATH);
        const rawData = fs.readFileSync(DB_PATH, 'utf-8');
        const db = JSON.parse(rawData);

        // 1. Update Settings
        console.log("Updating Settings...");
        db.settings = {
            ...db.settings,
            materialTypes: [
                "Hammadde",
                "Yarı Mamul",
                "Ambalaj",
                "Sarf Malzeme"
            ],
            materialKinds: [
                "Kabuklu Fındık",
                "İç Fındık",
                "Tatlandırıcı",
                "Kavanoz",
                "Kapak",
                "Etiket",
                "Poşet",
                "Kutu/Koli"
            ],
            variants: [
                "Standart",
                "Kavrulmuş",
                "Çiğ",
                "Kıyılmış",
                "Ezme",
                "1kg",
                "500gr"
            ],
            units: [
                "kg",
                "adet",
                "gr",
                "ton"
            ]
        };

        // 2. Define Materials
        console.log("Creating Logical Materials...");
        const materials = [
            // Hammaddeler (Raw)
            {
                id: "MAT-RAW-001",
                name: "Kabuklu Fındık (Sivri - Ham)",
                type: "Hammadde",
                category: "Kabuklu Fındık",
                variant: "Çiğ",
                unit: "kg",
                stock: 5000,
                minStock: 500,
                cost: 120,
                smartCode: "HAM-KAB-CIG-001",
                createdAt: new Date().toISOString()
            },
            {
                id: "MAT-RAW-002",
                name: "Pancar Şekeri (Çuval)",
                type: "Hammadde",
                category: "Tatlandırıcı",
                variant: "Standart",
                unit: "kg",
                stock: 200,
                minStock: 50,
                cost: 35,
                smartCode: "HAM-TAT-STD-001",
                createdAt: new Date().toISOString()
            },

            // Yarı Mamuller (Processed)
            {
                id: "MAT-SEMI-001",
                name: "Naturel İç Fındık (13-15mm)",
                type: "Yarı Mamul",
                category: "İç Fındık",
                variant: "Çiğ",
                unit: "kg",
                stock: 1250,
                minStock: 200,
                cost: 280,
                smartCode: "YAR-ICF-CIG-001",
                createdAt: new Date().toISOString()
            },
            {
                id: "MAT-SEMI-002",
                name: "Kavrulmuş İç Fındık (Çifte Kavrulmuş)",
                type: "Yarı Mamul",
                category: "İç Fındık",
                variant: "Kavrulmuş",
                unit: "kg",
                stock: 450,
                minStock: 100,
                cost: 320,
                smartCode: "YAR-ICF-KAV-001",
                createdAt: new Date().toISOString()
            },
            {
                id: "MAT-SEMI-003",
                name: "Fındık Püresi (Ezme Bazı)",
                type: "Yarı Mamul",
                category: "İç Fındık",
                variant: "Ezme",
                unit: "kg",
                stock: 150,
                minStock: 50,
                cost: 340,
                smartCode: "YAR-ICF-EZM-001",
                createdAt: new Date().toISOString()
            },

            // Ambalajlar (Packaging)
            {
                id: "MAT-PKG-001",
                name: "1kg Doypack Poşet (Kilitli)",
                type: "Ambalaj",
                category: "Poşet",
                variant: "1kg",
                unit: "adet",
                stock: 3500,
                minStock: 500,
                cost: 5.5,
                smartCode: "AMB-POS-1KG-001",
                createdAt: new Date().toISOString()
            },
            {
                id: "MAT-PKG-002",
                name: "350gr Cam Kavanoz (Altıgen)",
                type: "Ambalaj",
                category: "Kavanoz",
                variant: "Standart",
                unit: "adet",
                stock: 800,
                minStock: 200,
                cost: 12,
                smartCode: "AMB-KAV-STD-001",
                createdAt: new Date().toISOString()
            },
            {
                id: "MAT-PKG-003",
                name: "Metal Kapak (Gold - 66mm)",
                type: "Ambalaj",
                category: "Kapak",
                variant: "Standart",
                unit: "adet",
                stock: 1200,
                minStock: 200,
                cost: 2.5,
                smartCode: "AMB-KAP-STD-001",
                createdAt: new Date().toISOString()
            },
            {
                id: "MAT-LBL-001",
                name: "Etiket - Fındık Ezmesi (Rulo)",
                type: "Sarf Malzeme",
                category: "Etiket",
                variant: "Standart",
                unit: "adet",
                stock: 5000,
                minStock: 1000,
                cost: 1.25,
                smartCode: "SAR-ETI-STD-001",
                createdAt: new Date().toISOString()
            }
        ];

        db.materials = materials;

        // 3. Define Products with BOMs linked to new Materials
        console.log("Creating Logical Products & Recipes...");
        const products = [
            {
                id: "PROD-001",
                name: "1 Kg Lüks Kavrulmuş Fındık",
                description: "Özel harman çifte kavrulmuş Giresun fındığı.",
                price: 750,
                stock: 15, // Low stock, needs production
                category: "Kavrulmuş",
                weight: "1 kg",
                image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop",
                createdAt: new Date().toISOString(),
                bom: [
                    { materialId: "MAT-SEMI-002", quantity: 1.01 }, // 1.01kg Roasted Hazelnut (10g waste allowance)
                    { materialId: "MAT-PKG-001", quantity: 1 }      // 1 Bag
                ]
            },
            {
                id: "PROD-002",
                name: "Geleneksel Fındık Ezmesi (350gr)",
                description: "%70 fındık oranıyla kahvaltıların vazgeçilmezi.",
                price: 220,
                stock: 40,
                category: "Ezme",
                weight: "350 gr",
                image: "https://images.unsplash.com/photo-1615485925694-a039163d80b9?q=80&w=800&auto=format&fit=crop",
                createdAt: new Date().toISOString(),
                bom: [
                    { materialId: "MAT-SEMI-003", quantity: 0.245 }, // 245g Paste Base
                    { materialId: "MAT-RAW-002", quantity: 0.105 },  // 105g Sugar
                    { materialId: "MAT-PKG-002", quantity: 1 },      // 1 Jar
                    { materialId: "MAT-PKG-003", quantity: 1 },      // 1 Lid
                    { materialId: "MAT-LBL-001", quantity: 1 }       // 1 Label
                ]
            }
        ];

        // Preserve old products if needed, but for "Logical Test", fresh is better. 
        // Let's Append them or Replace? User said "Create Logical Materials". 
        // To be safe and clean, I will replace the products array effectively.
        db.products = products;

        // Write back
        fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
        console.log("Database successfully seeded with logical ERP data!");

    } catch (e) {
        console.error("Seeding failed:", e);
    }
}

seedData();
