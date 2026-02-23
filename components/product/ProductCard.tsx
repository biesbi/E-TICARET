
'use client';

import { useCartStore } from '@/lib/store';
import { toast } from 'react-hot-toast';

interface Product {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    price: number;
    stock: number;
    moq: number;
    unit: string;
    image: string | null;
}

export default function ProductCard({ product }: { product: Product }) {
    const addItem = useCartStore(state => state.addItem);

    const handleAddToCart = () => {
        addItem(product, product.moq || 1);
        toast.success(`${product.name} sepete eklendi!`, {
            icon: '🌰',
            style: { borderRadius: '10px', background: '#333', color: '#fff' }
        });
    };

    if (!product) return null;

    return (
        <div className="border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all bg-white group flex flex-col h-full">
            <div className="h-48 bg-gray-50 rounded-xl mb-4 relative overflow-hidden">
                {product.stock <= 0 && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-white font-bold text-xl z-10 backdrop-blur-sm">TÜKENDİ</div>
                )}
                <img
                    src={product.image || 'https://placehold.co/400?text=Findik'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    loading="lazy"
                />
            </div>

            <div className="flex-1">
                <h2 className="text-xl font-bold mb-2 text-gray-800 line-clamp-2">{product.name}</h2>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 h-10">{product.description}</p>

                <div className="flex justify-between items-end mt-auto">
                    <div>
                        <span className="block text-2xl font-black text-amber-700">
                            {product.price ? Number(product.price).toLocaleString('tr-TR') : '0'} ₺
                        </span>
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded inline-block mt-1">
                            MOQ: {product.moq || 1} {product.unit || 'adet'}
                        </span>
                    </div>
                </div>
            </div>

            <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className={`w-full mt-4 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 ${product.stock > 0
                        ? 'bg-amber-600 text-white hover:bg-amber-700 shadow-lg shadow-amber-600/20 active:scale-95'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
            >
                {product.stock > 0 ? (
                    <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                        Sepete Ekle
                    </>
                ) : 'Stok Tükendi'}
            </button>
        </div>
    );
}
