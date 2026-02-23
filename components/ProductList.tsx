'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/context/CartContext';
import { toast } from 'react-hot-toast';
import { Search, ShoppingCart, Eye, Star, Package, ChevronRight, Heart, Sparkles } from 'lucide-react';
import { useWishlist } from '@/lib/context/WishlistContext';

interface ProductListProps {
    initialProducts: Product[];
    initialSearch?: string;
}

export default function ProductList({ initialProducts, initialSearch = '' }: ProductListProps) {
    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('featured');
    const { addToCart } = useCart();
    const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
    const [page, setPage] = useState(1);
    const productsPerPage = 12;

    const categories = [
        { id: 'all', name: 'Tümü', icon: '✨' },
        { id: 'syrli', name: 'Sürlü', icon: '🌰' },
        { id: 'kabuklu', name: 'Kabuklu', icon: '🥜' },
        { id: 'ic', name: 'İç Fındık', icon: '🌱' },
        { id: 'kavrulmush', name: 'Kavrulmuş', icon: '🔥' },
        { id: 'ezme', name: 'Ezme', icon: '🍯' },
    ];

    const filteredProducts = useMemo(() => {
        let result = initialProducts.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.description.toLowerCase().includes(searchQuery.toLowerCase());

            const categoryObj = categories.find(c => c.id === selectedCategory);
            const matchesCategory = selectedCategory === 'all' ||
                p.category === selectedCategory ||
                (categoryObj && p.category?.toLowerCase().includes(categoryObj.name.toLowerCase())) ||
                (categoryObj && p.category?.toLowerCase().includes(categoryObj.id.toLowerCase()));

            return matchesSearch && matchesCategory;
        });

        switch (sortBy) {
            case 'price-low': result.sort((a, b) => a.price - b.price); break;
            case 'price-high': result.sort((a, b) => b.price - a.price); break;
            case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break;
            default: result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)); break;
        }
        return result;
    }, [initialProducts, searchQuery, selectedCategory, sortBy]);

    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const paginatedProducts = useMemo(() => {
        const startIndex = (page - 1) * productsPerPage;
        return filteredProducts.slice(startIndex, startIndex + productsPerPage);
    }, [filteredProducts, page]);

    useEffect(() => { setPage(1); }, [searchQuery, selectedCategory, sortBy]);

    const handleAddToCart = (product: Product) => {
        addToCart(product, 1);
        toast.success(`${product.name} sepete eklendi!`, {
            icon: '🛒',
            duration: 1500,
            style: { borderRadius: '20px', background: '#1e293b', color: '#fff', fontWeight: '900' },
        });
    };

    return (
        <div className="space-y-16">
            {/* Elegant Filter Bar */}
            <div className="glass p-6 md:p-8 rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border-white/40 flex flex-col lg:flex-row gap-8 items-center animate-in fade-in duration-700">
                <div className="relative w-full lg:flex-1 group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-amber-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Aradığınız lezzeti yazın..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-16 pr-8 py-5 bg-white border border-slate-100 rounded-[2rem] outline-none focus:ring-8 focus:ring-amber-500/5 focus:border-amber-500/30 transition-all font-bold text-slate-700 placeholder:text-slate-300 shadow-inner"
                    />
                </div>

                <div className="flex flex-wrap justify-center gap-4">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`flex items-center gap-3 px-8 py-4 rounded-full transition-all font-black text-[10px] uppercase tracking-[0.2em] border ${selectedCategory === cat.id
                                ? 'bg-slate-900 border-slate-900 text-white shadow-2xl shadow-slate-900/40 scale-105'
                                : 'bg-white border-slate-100 text-slate-400 hover:border-amber-200 hover:text-amber-600 hover:bg-amber-50/50'
                                }`}
                        >
                            <span className="text-sm">{cat.icon}</span>
                            {cat.name}
                        </button>
                    ))}
                </div>

                <div className="w-full lg:w-56">
                    <div className="relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full bg-white border border-slate-100 px-8 py-5 rounded-[2rem] outline-none focus:border-amber-500 font-black text-[10px] text-slate-600 appearance-none cursor-pointer uppercase tracking-widest shadow-inner"
                        >
                            <option value="featured">✨ Öne Çıkanlar</option>
                            <option value="price-low">📉 En Ucuz</option>
                            <option value="price-high">📈 En Pahalı</option>
                            <option value="name">🔤 İsim (A-Z)</option>
                        </select>
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                            <ChevronRight className="w-5 h-5 rotate-90" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Premium Grid */}
            {paginatedProducts.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
                    {paginatedProducts.map((product, idx) => {
                        const isFavorited = wishlist.some((item: Product) => item.id === product.id);
                        return (
                            <div
                                key={product.id}
                                className="group flex flex-col h-full animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden bg-slate-100 shadow-sm border border-slate-100 transition-all duration-700 group-hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] group-hover:-translate-y-2">
                                    {/* Image */}
                                    <img
                                        src={product.image || 'https://placehold.co/400x500'}
                                        alt={product.name}
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                    />

                                    {/* Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                                    {/* Top Badges */}
                                    <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-10">
                                        {product.featured && (
                                            <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg scale-90 origin-left">
                                                <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Premium</span>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => isFavorited ? removeFromWishlist(product.id) : addToWishlist(product)}
                                            className={`p-3.5 rounded-2xl backdrop-blur-md transition-all duration-500 shadow-lg ${isFavorited
                                                ? 'bg-red-500 text-white rotate-[360deg]'
                                                : 'bg-white/90 text-slate-400 hover:text-red-500 hover:scale-110'
                                                }`}
                                        >
                                            <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                                        </button>
                                    </div>

                                    {/* Quick Actions Hover */}
                                    <div className="absolute inset-x-6 bottom-6 translate-y-20 group-hover:translate-y-0 transition-transform duration-500 z-20">
                                        <button
                                            onClick={() => handleAddToCart(product)}
                                            disabled={product.stock <= 0}
                                            className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                            Sepete Ekle
                                        </button>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-8 pt-10 flex flex-col flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600/60 font-serif italic">
                                            {categories.find(c => c.id === product.category)?.name || product.category}
                                        </span>
                                        <div className="flex items-center gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />
                                            ))}
                                        </div>
                                    </div>

                                    <Link href={`/products/${product.id}`} className="block mb-4">
                                        <h3 className="text-2xl font-black text-slate-900 hover:text-amber-600 transition-colors tracking-tight leading-tight">
                                            {product.name}
                                        </h3>
                                    </Link>

                                    <div className="flex items-end justify-between mt-auto">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">{product.weight}</span>
                                            <div className="text-3xl font-black text-slate-900 tracking-tighter">
                                                {product.price.toLocaleString()} <span className="text-lg text-amber-600 italic">₺</span>
                                            </div>
                                        </div>
                                        <Link
                                            href={`/products/${product.id}`}
                                            className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-300 hover:border-amber-500 hover:text-amber-500 hover:bg-amber-50/50 transition-all duration-500"
                                        >
                                            <ChevronRight className="w-6 h-6" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white rounded-[4rem] p-24 text-center border border-slate-100 shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-white pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                            <Package className="w-16 h-16 text-slate-200" />
                        </div>
                        <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">Aradığınız Lezzeti Bulamadık</h3>
                        <p className="text-slate-400 font-medium mb-10 max-w-sm mx-auto">Farklı bir arama yapmaya veya filtreleri temizlemeye ne dersiniz?</p>
                        <button
                            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                            className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black hover:bg-black transition-all shadow-2xl shadow-slate-900/20 active:scale-95 uppercase tracking-widest text-xs"
                        >
                            TÜM FİLTRELERİ TEMİZLE
                        </button>
                    </div>
                </div>
            )}

            {/* Premium Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-10">
                    <button
                        onClick={() => { setPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        disabled={page === 1}
                        className="w-14 h-14 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:border-amber-500 hover:text-amber-500 transition-all disabled:opacity-20 flex items-center justify-center shadow-lg hover:shadow-xl"
                    >
                        <ChevronRight className="w-6 h-6 rotate-180" />
                    </button>

                    <div className="flex gap-2">
                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                onClick={() => { setPage(i + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                className={`w-14 h-14 rounded-2xl font-black transition-all text-xs tracking-widest ${page === i + 1
                                    ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/40'
                                    : 'bg-white text-slate-400 border border-slate-100 hover:border-amber-200 hover:bg-amber-50/50 shadow-md'
                                    }`}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => { setPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        disabled={page === totalPages}
                        className="w-14 h-14 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:border-amber-500 hover:text-amber-500 transition-all disabled:opacity-20 flex items-center justify-center shadow-lg hover:shadow-xl"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </div>
            )}
        </div>
    );
}
