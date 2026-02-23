'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Product, Review } from '@/lib/types';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { Heart, Star, Send, User, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ReviewSection from '@/components/ReviewSection';

export default function ProductDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { addToCart } = useCart();
    const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
    const [product, setProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [showSuccess, setShowSuccess] = useState(false);

    const [selectedVariant, setSelectedVariant] = useState<any>(null);

    useEffect(() => {
        loadProduct();
    }, [params.id]);

    const loadProduct = async () => {
        try {
            const res = await fetch('/api/products');
            const data = await res.json();
            const foundProduct = data.products.find((p: Product) => p.id === params.id);
            setProduct(foundProduct || null);
            // Default variant is the base product info OR first variant if available
            if (foundProduct?.weightVariants && foundProduct.weightVariants.length > 0) {
                // We don't necessarily set selectedVariant to one by default, 
                // but let's say the base weight/price is the "default".
            }
        } catch (error) {
            console.error('Error loading product:', error);
        } finally {
            setLoading(false);
        }
    };

    const currentPrice = selectedVariant ? selectedVariant.price : (product?.price || 0);
    const currentWeight = selectedVariant ? selectedVariant.weight : (product?.weight || '');
    const currentStock = selectedVariant ? selectedVariant.stock : (product?.stock || 0);

    const handleAddToCart = () => {
        if (product) {
            addToCart(product, quantity, selectedVariant);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }
    };

    const handleBuyNow = () => {
        if (product) {
            addToCart(product, quantity, selectedVariant);
            router.push('/cart');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl mb-4 block animate-bounce">🌰</span>
                    <p className="text-xl text-gray-600">Yükleniyor...</p>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <span className="text-9xl mb-4 block">😕</span>
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Ürün Bulunamadı</h2>
                    <Link href="/products" className="btn-primary">
                        Ürünlere Geri Dön
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-12 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Success Message */}
                {showSuccess && (
                    <div className="fixed top-24 right-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-2xl z-50 animate-bounce">
                        <p className="font-semibold">✓ Sepete eklendi!</p>
                    </div>
                )}

                {/* Breadcrumb */}
                <div className="mb-8 flex items-center gap-2 text-sm">
                    <Link href="/" className="text-amber-600 hover:text-amber-700">Ana Sayfa</Link>
                    <span className="text-gray-400">/</span>
                    <Link href="/products" className="text-amber-600 hover:text-amber-700">Ürünler</Link>
                    <span className="text-gray-400">/</span>
                    <span className="text-gray-600">{product.name}</span>
                </div>

                <div className="grid md:grid-cols-2 gap-12">
                    {/* Product Image */}
                    <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-12 flex items-center justify-center shadow-xl overflow-hidden min-h-[500px]">
                        {product.image && (product.image.startsWith('http') || product.image.startsWith('data:image')) ? (
                            <img
                                src={product.image}
                                alt={product.name}
                                className="max-w-full max-h-[400px] object-contain rounded-3xl shadow-2xl transition-transform hover:scale-110 duration-500"
                            />
                        ) : (
                            <div className="text-[200px] animate-float flex items-center justify-center">
                                {product.image || '🌰'}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div>
                        <div className="mb-4">
                            <span className="inline-block bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold uppercase">
                                {product.category}
                            </span>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-bold text-amber-900 mb-4">
                            {product.name}
                        </h1>

                        <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                            {product.description}
                        </p>

                        {/* Weight Selection (Variants) */}
                        {product.weightVariants && product.weightVariants.length > 0 && (
                            <div className="mb-8">
                                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Gramaj Seçimi</label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    <button
                                        onClick={() => setSelectedVariant(null)}
                                        className={`p-4 rounded-2xl border-2 transition-all text-left ${!selectedVariant
                                            ? 'border-amber-500 bg-amber-50'
                                            : 'border-slate-100 bg-white hover:border-amber-200'}`}
                                    >
                                        <div className="font-black text-slate-900">{product.weight}</div>
                                        <div className="text-sm font-bold text-amber-600">{product.price} ₺</div>
                                    </button>
                                    {product.weightVariants.map((v, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedVariant(v)}
                                            className={`p-4 rounded-2xl border-2 transition-all text-left ${selectedVariant?.weight === v.weight
                                                ? 'border-amber-500 bg-amber-50'
                                                : 'border-slate-100 bg-white hover:border-amber-200'}`}
                                        >
                                            <div className="font-black text-slate-900">{v.weight}</div>
                                            <div className="text-sm font-bold text-amber-600">{v.price} ₺</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Price & Discount */}
                        <div className="bg-white rounded-[2rem] p-8 mb-8 border border-slate-100 shadow-xl shadow-amber-900/5 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-bl-full -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>

                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                                SEÇİLEN ÜRÜN FİYATI
                            </p>

                            <div className="flex items-baseline gap-4">
                                <p className="text-6xl font-black text-slate-900 tracking-tighter">
                                    {currentPrice.toLocaleString()} <span className="text-2xl text-amber-600">₺</span>
                                </p>

                                {product.oldPrice && !selectedVariant && (
                                    <div className="flex flex-col">
                                        <p className="text-xl text-slate-300 line-through font-bold decoration-amber-500/30">
                                            {product.oldPrice.toLocaleString()} ₺
                                        </p>
                                        <span className="text-[10px] font-black bg-red-500 text-white px-2 py-0.5 rounded-lg w-fit mt-1 animate-bounce">
                                            %{Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)} İNDİRİM
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                                <span className="text-sm font-bold text-slate-400">Paket Ağırlığı: <span className="text-slate-900">{currentWeight}</span></span>
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">KDV Dahil</span>
                            </div>
                        </div>

                        {/* Stock Info */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-semibold text-gray-700">Stok Durumu:</span>
                                <span className={`font-bold ${currentStock > 20 ? 'text-green-600' :
                                    currentStock > 0 ? 'text-orange-600' : 'text-red-600'
                                    }`}>
                                    {currentStock > 0 ? `${currentStock} adet mevcut` : 'Tükendi'}
                                </span>
                            </div>
                            {currentStock > 0 && currentStock < 20 && (
                                <p className="text-sm text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
                                    ⚠️ Son {currentStock} ürün! Hemen sipariş verin.
                                </p>
                            )}
                        </div>

                        {/* Quantity Selector */}
                        {currentStock > 0 && (
                            <div className="mb-6">
                                <label className="block font-semibold text-gray-700 mb-3">Miktar:</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold text-xl transition-colors"
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        value={quantity}
                                        onChange={(e) => setQuantity(Math.max(1, Math.min(currentStock, parseInt(e.target.value) || 1)))}
                                        className="w-20 h-12 text-center border-2 border-gray-300 rounded-lg text-xl font-bold"
                                        min="1"
                                        max={currentStock}
                                    />
                                    <button
                                        onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                                        className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold text-xl transition-colors"
                                    >
                                        +
                                    </button>
                                    <span className="text-gray-600">
                                        Toplam: <span className="font-bold text-amber-700">{(currentPrice * quantity).toLocaleString()} ₺</span>
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-4 mb-8">
                            {product.stock > 0 ? (
                                <>
                                    <button
                                        onClick={handleAddToCart}
                                        className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
                                    >
                                        🛒 Sepete Ekle
                                    </button>
                                    <button
                                        onClick={handleBuyNow}
                                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
                                    >
                                        ⚡ Hemen Al
                                    </button>
                                    <button
                                        onClick={() => wishlist.some(item => item.id === product.id)
                                            ? removeFromWishlist(product.id)
                                            : addToWishlist(product)
                                        }
                                        className={`p-4 rounded-xl border transition-all ${wishlist.some(item => item.id === product.id)
                                            ? 'bg-red-50 border-red-200 text-red-500'
                                            : 'bg-white border-gray-200 text-gray-400 hover:border-red-200 hover:text-red-500'
                                            }`}
                                    >
                                        <Heart className={`w-6 h-6 ${wishlist.some(item => item.id === product.id) ? 'fill-current' : ''}`} />
                                    </button>
                                </>
                            ) : (
                                <button
                                    disabled
                                    className="flex-1 bg-gray-300 text-gray-500 py-4 rounded-lg font-bold text-lg cursor-not-allowed"
                                >
                                    Stokta Yok
                                </button>
                            )}
                        </div>

                        {/* Features */}
                        <div className="bg-white rounded-xl p-6 shadow-lg border border-amber-100">
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Ürün Özellikleri</h3>
                            <ul className="space-y-3">
                                <li className="flex items-center gap-2">
                                    <span className="text-green-500 text-xl">✓</span>
                                    <span className="text-gray-600">%100 Doğal ve Organik</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-green-500 text-xl">✓</span>
                                    <span className="text-gray-600">Taze Ürün Garantisi</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-green-500 text-xl">✓</span>
                                    <span className="text-gray-600">Ücretsiz Kargo</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-green-500 text-xl">✓</span>
                                    <span className="text-gray-600">Hızlı Teslimat</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Review Section */}
                <ReviewSection productId={params.id as string} />
            </div>
        </div>
    );
}

