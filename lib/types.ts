export interface BOMItem {
    materialId: string;
    component: string;
    quantity: number;
    unit: string;
}

export interface Material {
    id: string;
    name: string;
    unit: 'kg' | 'Adet' | 'Metre' | 'Litre';
    stock: number;
    minStock: number;
    cost: number;
    type?: string;          // e.g., "Hammadde"
    category?: string;      // e.g., "Fındık"
    variant?: string;       // e.g., "Kavrulmuş"
    smartCode?: string;     // e.g., "HMD-FIN-KVR-001"
    createdAt?: string;
    updatedAt?: string;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    category: 'syrli' | 'kabuklu' | 'cig' | 'kavrulmush' | 'ic' | 'ezme' | 'diger';
    weight: string;
    stock: number;
    featured: boolean;
    oldPrice?: number;
    weightVariants?: { weight: string; price: number; stock: number }[];
    variantLabel?: string; // Custom label for variants (e.g., "Beden", "Renk", "Ağırlık")
    createdAt: string;
    materialType?: string;
    materialKind?: string;
    bom?: BOMItem[];
}

export interface CartItem {
    product: Product;
    quantity: number;
    selectedVariant?: { weight: string; price: number };
}

export interface Order {
    id: string;
    orderNumber: string;
    items: CartItem[];
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    city: string;
    total: number;
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'PAID' | 'PENDING_PAYMENT';
    createdAt: string;
    fullName?: string;
    totalAmount?: number;
    trackingNumber?: string;
}

export interface Banner {
    id: string;
    title: string;
    subtitle: string;
    image: string;
    video?: string;
    buttonText: string;
    buttonLink: string;
    order?: number;
}

export interface Admin {
    username: string;
    password: string;
}


export interface Category {
    id: string;
    name: string;
}

export interface Settings {
    siteName: string;
    categories: Category[];
    materialTypes: string[];
    materialKinds: string[];
    units?: string[];
    email?: string;
    phone?: string;
    address?: string;
}

export interface Review {
    id: string;
    productId: string;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
    createdAt: string;
    status: 'pending' | 'approved' | 'rejected';
}
