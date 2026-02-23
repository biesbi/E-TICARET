'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    Clock,
    CheckCircle2,
    Truck,
    Home,
    AlertCircle,
    History,
    Search,
    ChevronLeft
} from 'lucide-react';

export default function OrderTrackingPage() {
    const { id } = useParams();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                // Admin API'sini kullanabiliriz veya public bir track API'si oluşturabiliriz
                // Şimdilik client-side verisinden veya mock olarak admin orders'dan çekelim
                const res = await fetch(`/api/admin/orders?limit=1000`); // Büyük limit ile ara
                const data = await res.json();
                // API { orders: [], total: ... } döndürüyor
                const found = (data.orders || []).find((o: any) => o.id === id);
                setOrder(found || null);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchOrder();
    }, [id]);

    const steps = [
        { key: 'PENDING_PAYMENT', label: 'Sipariş Alındı', icon: <Clock className="w-6 h-6" />, desc: 'Ödemeniz onaylandığında işleme alınacaktır.' },
        { key: 'PAID', label: 'Hazırlanıyor', icon: <History className="w-6 h-6" />, desc: 'Ürünleriniz özenle paketleniyor.' },
        { key: 'SHIPPED', label: 'Kargoya Verildi', icon: <Truck className="w-6 h-6" />, desc: 'Siparişiniz yola çıktı.' },
        { key: 'DELIVERED', label: 'Teslim Edildi', icon: <CheckCircle2 className="w-6 h-6" />, desc: 'Afiyet olsun!' }
    ];

    const getCurrentStep = () => {
        if (!order) return -1;
        return steps.findIndex(s => s.key === order.status);
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-600 border-t-transparent"></div>
        </div>
    );

    if (!order) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white rounded-[3rem] p-12 text-center shadow-xl border border-slate-100">
                <AlertCircle className="w-20 h-20 text-slate-200 mx-auto mb-6" />
                <h1 className="text-2xl font-black text-slate-800 mb-2">Sipariş Bulunamadı</h1>
                <p className="text-slate-500 mb-8">Girdiğiniz sipariş numarası sistemimizde kayıtlı değil veya henüz işlenmemiş.</p>
                <Link href="/" className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black transition-all hover:bg-black">
                    <Home className="w-5 h-5" />
                    ANA SAYFAYA DÖN
                </Link>
            </div>
        </div>
    );

    const activeStepIdx = getCurrentStep();

    return (
        <div className="min-h-screen bg-slate-50 py-12 md:py-20 px-4">
            <div className="max-w-4xl mx-auto">
                <Link href="/" className="inline-flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-900 transition-colors mb-8">
                    <ChevronLeft className="w-4 h-4" />
                    Alışverişe Dön
                </Link>

                <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
                    <div className="p-8 md:p-12 border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-50/30">
                        <div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Canlı Sipariş Takibi</span>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tighter">#{order.orderNumber}</h1>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-black text-slate-700">{order.fullName}</div>
                            <div className="text-xs text-slate-400 mt-1">{new Date(order.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                        </div>
                    </div>

                    <div className="p-8 md:p-12 lg:p-16">
                        <div className="relative">
                            {/* Progress Line */}
                            <div className="absolute left-[31px] md:left-auto md:top-[30px] md:left-0 md:right-0 h-full md:h-1 w-1 md:w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="bg-emerald-500 h-full md:w-full transition-all duration-1000"
                                    style={{
                                        width: typeof window !== 'undefined' && window.innerWidth < 768 ? '100%' : `${(activeStepIdx / (steps.length - 1)) * 100}%`,
                                        height: typeof window !== 'undefined' && window.innerWidth >= 768 ? '100%' : `${(activeStepIdx / (steps.length - 1)) * 100}%`
                                    }}
                                ></div>
                            </div>

                            {/* Steps */}
                            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-0">
                                {steps.map((step, idx) => {
                                    const isActive = idx <= activeStepIdx;
                                    const isCurrent = idx === activeStepIdx;

                                    return (
                                        <div key={idx} className="flex flex-row md:flex-col items-center gap-6 md:gap-4 md:w-48 text-center bg-white">
                                            <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 transition-all duration-500 z-10 ${isActive ? 'bg-emerald-500 border-emerald-100 text-white shadow-lg shadow-emerald-500/20 scale-110' : 'bg-white border-slate-50 text-slate-300'
                                                } ${isCurrent ? 'animate-pulse' : ''}`}>
                                                {step.icon}
                                            </div>
                                            <div className="text-left md:text-center">
                                                <div className={`font-black text-sm uppercase tracking-widest ${isActive ? 'text-slate-900' : 'text-slate-300'}`}>
                                                    {step.label}
                                                </div>
                                                <p className="hidden md:block text-xs text-slate-400 mt-2 font-medium leading-relaxed">
                                                    {step.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {order.trackingNumber && (
                            <div className="mt-20 p-8 bg-indigo-50 rounded-[2rem] border border-indigo-100 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
                                        <Truck className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Kargo Takip No</div>
                                        <div className="text-xl font-black text-indigo-900 font-mono tracking-tighter">{order.trackingNumber}</div>
                                    </div>
                                </div>
                                <button className="w-full md:w-auto bg-indigo-600 text-white px-8 py-4 rounded-xl font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
                                    KARGOYU SORGULA
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
