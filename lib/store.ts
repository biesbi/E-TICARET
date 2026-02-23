
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    productId: string;
    name: string;
    price: number;
    slug: string;
    image: string;
    quantity: number;
    moq: number;
    unit: string;
}

interface CartStore {
    items: CartItem[];
    addItem: (product: any, quantity: number) => void;
    removeItem: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    total: () => number;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (product, qty = 1) => {
                const currentItems = get().items;
                const existing = currentItems.find(i => i.productId === product.id);

                // MOQ Kontrolü: Eğer eklenen miktar MOQ'dan azsa, MOQ kadar ekle.
                const quantity = qty < product.moq ? product.moq : qty;

                if (existing) {
                    set({
                        items: currentItems.map(i =>
                            i.productId === product.id
                                ? { ...i, quantity: i.quantity + quantity }
                                : i
                        )
                    });
                } else {
                    set({
                        items: [...currentItems, {
                            productId: product.id,
                            name: product.name,
                            price: Number(product.price),
                            slug: product.slug,
                            image: product.image || '',
                            moq: product.moq,
                            unit: product.unit,
                            quantity
                        }]
                    });
                }
            },
            removeItem: (id) => set({ items: get().items.filter(i => i.productId !== id) }),
            updateQuantity: (id, qty) => set({ items: get().items.map(i => i.productId === id ? { ...i, quantity: qty } : i) }),
            clearCart: () => set({ items: [] }),
            total: () => get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        }),
        { name: 'hazel-wholesale-cart' } // localStorage key
    )
);
