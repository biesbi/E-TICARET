'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { CheckCircle2, Package, ArrowRight, Home, Receipt } from 'lucide-react';
import { toast } from 'react-hot-toast';

function CheckoutSuccessContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [orderId, setOrderId] = useState<string | null>(null);

    useEffect(() => {
        const id = searchParams.get('id');
        if (id) {
            setOrderId(id);
        }
    }, [searchParams]);

    const copyOrderId = () => {
        if (orderId) {
            navigator.clipboard.writeText(orderId);
            toast.success('Sipariş no kopyalandı');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-20">
            <div className="max-w-2xl w-full bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 p-8 md:p-16 text-center animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner relative">
                    <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                    <div className="absolute inset-0 bg-emerald-400/20 rounded-full animate-ping opacity-25"></div>
                </div>

                <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-4">Siparişiniz Başarıyla Alındı!</h1>
                <p className="text-slate-500 text-lg font-medium max-w-md mx-auto mb-10">
                    Taze Başiskele fındıkları için hazırlıklara başladık. Kalite kontrolünden geçtikten sonra yola çıkacak.
                </p>

                {orderId && (
                    <div className="bg-slate-50 rounded-3xl p-8 mb-10 border border-slate-100 relative group overflow-hidden">
                        <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500"></div>
                        <div className="flex flex-col items-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sipariş Numarası</span>
                            <div className="flex items-center gap-3">
                                <span className="text-2xl font-black text-slate-800 font-mono tracking-tighter">
                                    #{orderId.substring(0, 12).toUpperCase()}
                                </span>
                                <button onClick={copyOrderId} className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-400">
                                    📋
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-4 mb-10">
                    <Link
                        href={`/orders/track/${orderId}`}
                        className="flex items-center justify-center gap-3 bg-slate-900 text-white p-5 rounded-2xl font-black hover:bg-black transition-all shadow-xl shadow-slate-900/20 active:scale-95"
                    >
                        <Package className="w-5 h-5" />
                        SİPARİŞİ TAKİP ET
                    </Link>
                    <Link
                        href="/profile"
                        className="flex items-center justify-center gap-3 bg-amber-50 text-amber-700 p-5 rounded-2xl font-black hover:bg-amber-100 transition-all border border-amber-100 active:scale-95"
                    >
                        <Receipt className="w-5 h-5" />
                        SİPARİŞLERİM
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                    <Link href="/" className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-900 transition-colors group">
                        <Home className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                        Ana Sayfa
                    </Link>
                    <span className="hidden md:block w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
                    <Link href="/products" className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-amber-600 transition-colors group">
                        Yeni Ürünler
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <CheckoutSuccessContent />
        </Suspense>
    );
}
