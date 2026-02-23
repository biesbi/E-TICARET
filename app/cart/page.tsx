
'use client';

import { useCart } from '@/lib/context/CartContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => { setIsClient(true); }, []);
    if (!isClient) return null;

    if (cart.length === 0) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Sepetiniz Boş 😔</h2>
                <p className="text-gray-500 mb-8">Henüz ürün eklemediniz.</p>
                <button
                    onClick={() => router.push('/')}
                    className="bg-amber-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-amber-700 transition shadow-lg shadow-amber-600/20"
                >
                    Alışverişe Başla
                </button>
            </div>
        );
    }

    // items -> cart, item.productId -> item.product.id, item.moq -> item.product.moq
    // Context yapısında cart: CartItem[] (CartItem: { product: Product, quantity: number })
    // Product tipinde 'moq' alanı olmayabilir (types.ts'de yoktu, ama persistence.ts'de initialData'da yoktu, p1, p2'de yoktu).
    // types.ts'de moq yok.
    // O yüzden moq kontrolünü kaldırıyorum veya varsayılan 1 yapıyorum.

    // Note: types.ts Product arayüzünde 'moq' yok.

    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8 text-gray-900 border-b pb-4">Alışveriş Sepeti ({cart.length})</h1>

            <div className="grid lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-6">
                    {cart.map((item, idx) => {
                        const price = item.selectedVariant ? item.selectedVariant.price : item.product.price;
                        const weight = item.selectedVariant ? item.selectedVariant.weight : item.product.weight;
                        const itemKey = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.weight}` : item.product.id;

                        return (
                            <div key={itemKey} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 items-center transition hover:shadow-md">
                                <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                                    <img src={item.product.image || 'https://placehold.co/100'} alt={item.product.name} className="w-full h-full object-cover" />
                                </div>

                                <div className="flex-1 text-center md:text-left">
                                    <h3 className="font-bold text-lg text-gray-800 mb-1">{item.product.name}</h3>
                                    <p className="text-gray-500 text-sm">Birim Fiyat: <span className="font-medium text-gray-900">{price.toLocaleString()} ₺</span> / {weight}</p>
                                    {item.selectedVariant && (
                                        <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded font-black uppercase tracking-tighter">Seçilen Gramaj: {weight}</span>
                                    )}
                                </div>

                                <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-xl border border-gray-200">
                                    <button
                                        onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1), item.selectedVariant?.weight)}
                                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm font-bold text-gray-600 hover:text-amber-600 hover:scale-110 transition active:scale-95"
                                    >-</button>
                                    <span className="font-bold w-12 text-center text-gray-800">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedVariant?.weight)}
                                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm font-bold text-gray-600 hover:text-amber-600 hover:scale-110 transition active:scale-95"
                                    >+</button>
                                </div>

                                <div className="text-right min-w-[100px]">
                                    <p className="font-bold text-lg text-amber-700">{(price * item.quantity).toLocaleString()} ₺</p>
                                    <button
                                        onClick={() => removeFromCart(item.product.id, item.selectedVariant?.weight)}
                                        className="text-red-500 text-xs mt-2 underline hover:text-red-700 font-medium"
                                    >
                                        Kaldır
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="lg:sticky lg:top-8 h-fit">
                    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                        <h3 className="text-xl font-bold mb-6 text-gray-800">Sipariş Özeti</h3>

                        <div className="flex justify-between items-center mb-4 text-gray-600">
                            <span>Ara Toplam</span>
                            <span>{getCartTotal().toLocaleString()} ₺</span>
                        </div>

                        <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-2xl font-black text-amber-700 mb-8">
                            <span>Genel Toplam</span>
                            <span>{getCartTotal().toLocaleString()} ₺</span>
                        </div>

                        <button
                            onClick={() => router.push('/checkout')}
                            className="w-full bg-amber-600 text-white font-bold py-4 rounded-xl hover:bg-amber-700 transition shadow-lg shadow-amber-600/30"
                        >
                            Ödemeye Geç
                        </button>

                        <button
                            onClick={() => router.push('/')}
                            className="w-full mt-4 text-gray-500 font-medium hover:text-gray-900 transition underline text-sm"
                        >
                            Alışverişe Devam Et
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
