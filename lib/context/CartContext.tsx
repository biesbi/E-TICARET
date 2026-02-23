'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem } from '@/lib/types';

interface CartContextType {
    cart: CartItem[];
    addToCart: (product: Product, quantity?: number, variant?: { weight: string; price: number }) => void;
    removeFromCart: (productId: string, variantWeight?: string) => void;
    updateQuantity: (productId: string, quantity: number, variantWeight?: string) => void;
    clearCart: () => void;
    getCartTotal: () => number;
    getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [mounted, setMounted] = useState(false);

    // Load cart from localStorage on mount
    useEffect(() => {
        setMounted(true);
        const savedCart = localStorage.getItem('hazelnut-cart');
        if (savedCart) {
            setCart(JSON.parse(savedCart));
        }
    }, []);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        if (mounted) {
            localStorage.setItem('hazelnut-cart', JSON.stringify(cart));
        }
    }, [cart, mounted]);

    const addToCart = (product: Product, quantity: number = 1, variant?: { weight: string; price: number }) => {
        setCart(prevCart => {
            const variantKey = variant ? `${product.id}-${variant.weight}` : product.id;
            const existingItem = prevCart.find(item => {
                const itemKey = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.weight}` : item.product.id;
                return itemKey === variantKey;
            });

            if (existingItem) {
                return prevCart.map(item => {
                    const itemKey = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.weight}` : item.product.id;
                    return itemKey === variantKey
                        ? { ...item, quantity: item.quantity + quantity }
                        : item;
                });
            }

            return [...prevCart, { product, quantity, selectedVariant: variant }];
        });
    };

    const removeFromCart = (productId: string, variantWeight?: string) => {
        const itemKey = variantWeight ? `${productId}-${variantWeight}` : productId;
        setCart(prevCart => prevCart.filter(item => {
            const currentItemKey = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.weight}` : item.product.id;
            return currentItemKey !== itemKey;
        }));
    };

    const updateQuantity = (productId: string, quantity: number, variantWeight?: string) => {
        if (quantity <= 0) {
            removeFromCart(productId, variantWeight);
            return;
        }

        const itemKey = variantWeight ? `${productId}-${variantWeight}` : productId;
        setCart(prevCart =>
            prevCart.map(item => {
                const currentItemKey = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.weight}` : item.product.id;
                return currentItemKey === itemKey
                    ? { ...item, quantity }
                    : item;
            })
        );
    };

    const clearCart = () => {
        setCart([]);
    };

    const getCartTotal = () => {
        return cart.reduce((total, item) => {
            const price = item.selectedVariant ? item.selectedVariant.price : item.product.price;
            return total + (price * item.quantity);
        }, 0);
    };

    const getCartCount = () => {
        return cart.reduce((count, item) => count + item.quantity, 0);
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                getCartTotal,
                getCartCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
