
'use client';

import Link from 'next/link';
import { useCartStore } from '@/lib/store';
import { useEffect, useState } from 'react';

export default function Header() {
    const items = useCartStore(state => state.items);
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    const itemCount = mounted ? items.reduce((acc, item) => acc + item.quantity, 0) : 0;

    return (
        <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold text-amber-900 tracking-tight flex items-center gap-2">
                    🌰 <span className="text-amber-700">Hazel</span>Wholesale
                </Link>

                <nav className="hidden md:flex gap-6 items-center text-gray-600 font-medium">
                    <Link href="/" className="hover:text-amber-800 transition">Ürünler</Link>
                    <Link href="/about" className="hover:text-amber-800 transition">Hakkımızda</Link>
                    <Link href="/contact" className="hover:text-amber-800 transition">İletişim</Link>
                </nav>

                <div className="flex items-center gap-4">
                    <Link href="/cart" className="relative p-2 hover:bg-gray-100 rounded-full transition group">
                        <span className="sr-only">Sepet</span>
                        <svg className="w-6 h-6 text-gray-700 group-hover:text-amber-700 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        {itemCount > 0 && (
                            <span className="absolute top-0 right-0 bg-amber-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center -mr-1 -mt-1 shadow-sm border border-white">
                                {itemCount}
                            </span>
                        )}
                    </Link>
                    <Link href="/admin/login" className="text-sm font-medium text-gray-500 hover:text-gray-900 border px-3 py-1 rounded hidden md:block hover:bg-gray-50 transition">
                        Yönetici
                    </Link>
                </div>
            </div>
        </header>
    );
}
