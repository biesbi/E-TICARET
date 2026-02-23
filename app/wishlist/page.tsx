
'use client';

import { useWishlist } from '@/lib/context/WishlistContext';
import { useCart } from '@/lib/context/CartContext';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingCart, Trash2, ArrowLeft, Star } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function WishlistPage() {
    const { wishlist, removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) return null;

    if (wishlist.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 animate-in fade-in duration-700">
                <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
                    <Heart className="w-12 h-12 text-red-500 fill-red-500/20" />
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-2">Favorileriniz Boş</h2>
                <p className="text-slate-500 mb-8 max-w-sm text-center font-medium">
                    Beğendiğiniz ürünleri buraya ekleyerek daha sonra kolayca bulabilirsiniz.
                </p>
                <Link
                    href="/products"
                    className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-black transition-all shadow-xl shadow-slate-900/20 group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    ÜRÜNLERİ KEŞFET
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-16">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Favorilerim</h1>
                    <p className="text-slate-500 mt-2 font-medium">Beğendiğiniz ürünleri sepetinize ekleyebilir veya yönetebilirsiniz.</p>
                </div>
                <span className="bg-red-50 text-red-600 px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest border border-red-100 italic">
                    {wishlist.length} ÜRÜN FAVORİDE
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {wishlist.map((product) => (
                    <div
                        key={product.id}
                        className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden relative flex flex-col"
                    >
                        {/* Image Container */}
                        <div className="aspect-square relative overflow-hidden bg-slate-100">
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                            {/* Remove Button */}
                            <button
                                onClick={() => removeFromWishlist(product.id)}
                                className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md text-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white shadow-lg"
                                title="Kaldır"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-8 flex-1 flex flex-col">
                            <div className="mb-4">
                                <span className="text-[10px] font-black uppercase text-amber-600 tracking-[0.2em] mb-1 block">
                                    {product.category || 'GENEL'}
                                </span>
                                <h3 className="text-xl font-black text-slate-900 leading-tight">
                                    <Link href={`/products/${product.id}`} className="hover:text-amber-600 transition-colors">
                                        {product.name}
                                    </Link>
                                </h3>
                            </div>

                            <div className="flex items-center gap-1 mb-6">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                                ))}
                                <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">(Yeni)</span>
                            </div>

                            <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Fiyat</span>
                                    <span className="text-2xl font-black text-amber-700">{product.price.toLocaleString()} ₺</span>
                                </div>
                                <button
                                    onClick={() => {
                                        addToCart(product);
                                        router.push('/cart');
                                    }}
                                    className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:bg-amber-600 transition-all shadow-lg shadow-slate-900/10 hover:shadow-amber-600/20 group/btn"
                                >
                                    <ShoppingCart className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-20 p-10 bg-slate-900 rounded-[3rem] text-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                <div className="relative z-10">
                    <h3 className="text-3xl font-black text-white mb-4 italic">Alışverişe Hazır Mısınız?</h3>
                    <p className="text-slate-400 mb-8 max-w-lg mx-auto font-medium">Favorilerinizdeki ürünleri hemen sepetinize ekleyip güvenle sipariş verebilirsiniz.</p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            href="/"
                            className="bg-amber-500 text-slate-900 px-8 py-4 rounded-2xl font-black hover:bg-amber-400 transition-all w-full sm:w-auto uppercase tracking-widest text-xs"
                        >
                            ANA SAYFAYA DÖN
                        </Link>
                        <Link
                            href="/cart"
                            className="bg-white/10 text-white backdrop-blur-md px-8 py-4 rounded-2xl font-black hover:bg-white/20 transition-all w-full sm:w-auto uppercase tracking-widest text-xs border border-white/10"
                        >
                            SEPETE GİT
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
