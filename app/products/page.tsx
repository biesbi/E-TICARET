
import { Product } from '@/lib/types';
import ProductList from '@/components/ProductList';
import { getDB } from '@/lib/persistence';

export const dynamic = 'force-dynamic';

export default function ProductsPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
    const db = getDB();
    const products: Product[] = db.products || [];

    return (
        <div className="min-h-screen bg-gray-50/50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-6xl md:text-7xl font-black mb-6 tracking-tight">
                        <span className="text-gradient">Premium Koleksiyon</span>
                    </h1>
                    <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
                        Başiskele'nin en bereketli bahçelerinden, özenle seçilmiş taze ve doğal fındık çeşitlerimiz.
                    </p>
                </div>

                <Suspense fallback={<div className="text-center py-20 font-black text-slate-200 animate-pulse">LİSTELENİYOR...</div>}>
                    <ProductListWrapper products={products} searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}

async function ProductListWrapper({ products, searchParams }: { products: Product[], searchParams: Promise<{ search?: string }> }) {
    const { search } = await searchParams;
    return <ProductList initialProducts={products} initialSearch={search} />;
}

import { Suspense } from 'react';
