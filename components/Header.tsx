'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { Heart, Search, ShoppingCart, User, Menu, X } from 'lucide-react';

export default function Header() {
    const { getCartCount } = useCart();
    const { wishlist } = useWishlist();
    const [cartCount, setCartCount] = useState(0);
    const [scrolled, setScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        setCartCount(getCartCount());
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);

        // Kullanıcı durumunu kontrol et
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }

        return () => window.removeEventListener('scroll', handleScroll);
    }, [getCartCount]);

    const getUserHref = () => {
        if (!user) return '/login';
        if (user.role === 'admin') return '/admin/dashboard';
        return '/profile';
    };

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${scrolled
                ? 'py-3 bg-white/95 backdrop-blur-xl shadow-lg border-b border-slate-100'
                : 'py-6 bg-gradient-to-b from-black/60 to-transparent'
                }`}
        >
            <div className="container mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link href="/market" className="group flex items-center gap-2">
                    <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg group-hover:rotate-12 transition-transform duration-500">
                        🌰
                    </div>
                    <div>
                        <span className={`text-2xl font-black tracking-tighter block leading-none transition-colors ${scrolled ? 'text-slate-900' : 'text-white'}`}>biesbi<span className="text-amber-500">fındık</span></span>
                        <span className={`text-[8px] font-black uppercase tracking-[0.4em] block mt-0.5 transition-colors ${scrolled ? 'text-slate-400' : 'text-slate-300'}`}>Premium Selection</span>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden lg:flex items-center gap-12">
                    {[
                        { name: 'Ana Sayfa', path: '/market' },
                        { name: 'Ürünler', path: '/products' },
                        { name: 'Hikayemiz', path: '/about' },
                        { name: 'İletişim', path: '/#footer' },
                    ].map((item) => (
                        <Link
                            key={item.name}
                            href={item.path}
                            className={`text-xs font-black transition-colors uppercase tracking-[0.2em] relative group ${scrolled ? 'text-slate-500 hover:text-amber-600' : 'text-slate-200 hover:text-white'}`}
                        >
                            {item.name}
                            <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-amber-500 transition-all duration-300 group-hover:w-full"></span>
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-2 mr-4">
                        <div className="relative group">
                            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${scrolled ? 'text-slate-400' : 'text-slate-300'}`} />
                            <input
                                type="text"
                                placeholder="Ara..."
                                className={`pl-9 pr-4 py-2 border border-transparent rounded-full text-xs font-bold outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500/20 focus:bg-white transition-all w-32 focus:w-48 ${scrolled ? 'bg-slate-100/50 text-slate-700' : 'bg-white/10 text-white placeholder:text-slate-300 focus:text-slate-700'}`}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        const query = e.currentTarget.value.trim();
                                        if (query) {
                                            window.location.href = `/products?search=${encodeURIComponent(query)}`;
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>

                    <Link
                        href="/wishlist"
                        className="relative w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-red-500 transition-all hover:shadow-lg"
                    >
                        <Heart className={`w-5 h-5 ${wishlist.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                        {wishlist.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black flex items-center justify-center rounded-full ring-4 ring-white">
                                {wishlist.length}
                            </span>
                        )}
                    </Link>

                    <Link
                        href="/cart"
                        className="relative w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-900 text-white hover:bg-black transition-all hover:shadow-xl shadow-slate-900/20 active:scale-95"
                    >
                        <ShoppingCart className="w-5 h-5" />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-900 text-[8px] font-black flex items-center justify-center rounded-full ring-4 ring-slate-900">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="lg:hidden w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-900"
                    >
                        {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>

                    <Link href={getUserHref()} className={`hidden sm:flex w-10 h-10 items-center justify-center rounded-2xl transition-all shadow-sm ${scrolled ? 'bg-amber-50 text-amber-600 border border-amber-100/50 hover:bg-amber-100' : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'}`}>
                        <User className="w-5 h-5" />
                    </Link>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-100 p-6 animate-in slide-in-from-top duration-300">
                    <nav className="flex flex-col gap-4">
                        {[
                            { name: 'Ana Sayfa', path: '/market' },
                            { name: 'Ürünler', path: '/products' },
                            { name: 'Hikayemiz', path: '/about' },
                            { name: 'İletişim', path: '/#footer' },
                        ].map((item) => (
                            <Link
                                key={item.name}
                                href={item.path}
                                onClick={() => setIsMenuOpen(false)}
                                className="text-sm font-black text-slate-700 hover:text-amber-600 uppercase tracking-widest py-2"
                            >
                                {item.name}
                            </Link>
                        ))}
                        <Link
                            href={getUserHref()}
                            onClick={() => setIsMenuOpen(false)}
                            className="mt-4 flex items-center justify-center gap-2 bg-slate-900 text-white p-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20"
                        >
                            <User className="w-4 h-4 text-amber-500" />
                            Hesabım
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}
