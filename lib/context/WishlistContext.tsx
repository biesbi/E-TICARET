'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '@/lib/types';
import { toast } from 'react-hot-toast';

interface WishlistContextType {
    wishlist: Product[];
    addToWishlist: (product: Product) => void;
    removeFromWishlist: (productId: string) => void;
    clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
    const [wishlist, setWishlist] = useState<Product[]>([]);

    useEffect(() => {
        const savedWishlist = localStorage.getItem('wishlist');
        if (savedWishlist) {
            try {
                setWishlist(JSON.parse(savedWishlist));
            } catch (e) {
                console.error('Failed to parse wishlist', e);
            }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }, [wishlist]);

    const addToWishlist = (product: Product) => {
        if (wishlist.some((item) => item.id === product.id)) return;

        toast.success(`${product.name} favorilere eklendi!`, {
            icon: '❤️',
            style: { borderRadius: '20px', background: '#1e293b', color: '#fff', fontWeight: '900' },
        });
        setWishlist((prev) => [...prev, product]);
    };

    const removeFromWishlist = (productId: string) => {
        const product = wishlist.find(p => p.id === productId);
        if (product) {
            toast.error(`${product.name} favorilerden çıkarıldı.`, {
                icon: '💔',
                style: { borderRadius: '20px', background: '#1e293b', color: '#fff', fontWeight: '900' },
            });
        }
        setWishlist((prev) => prev.filter((item) => item.id !== productId));
    };

    const clearWishlist = () => {
        setWishlist([]);
    };

    return (
        <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, clearWishlist }}>
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);
    if (context === undefined) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
}
