'use client';

import { useState, useEffect } from 'react';
import {
    TrendingUp, Users, Package, ShoppingCart, ArrowUpRight,
    ArrowDownRight, Clock, AlertTriangle, ChevronRight,
    DollarSign, Percent, Zap, Target, Star, Plus
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalProducts: 0,
        avgOrderValue: 0,
        conversionRate: 3.2,
        profitMargin: 0,
        totalCost: 0,
        recentOrders: [] as any[],
        lowStockProducts: [] as any[],
        topProducts: [] as any[]
    });
    const [loading, setLoading] = useState(true);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const [ordersRes, productsRes, materialsRes] = await Promise.all([
                fetch('/api/admin/orders'),
                fetch('/api/products'),
                fetch('/api/admin/materials')
            ]);

            const orderData = ordersRes.ok ? await ordersRes.json() : { orders: [] };
            const productData = productsRes.ok ? await productsRes.json() : { products: [] };
            const materialData = materialsRes.ok ? await materialsRes.json() : { materials: [] };

            const orders = orderData.orders || [];
            const products = productData.products || [];
            const materials = materialData.materials || [];

            // 1. Calculate Financials (Revenue & Cost)
            const paidOrders = orders.filter((o: any) => o.status === 'PAID' || o.status === 'SHIPPED' || o.status === 'delivered');
            const revenue = paidOrders.reduce((sum: number, o: any) => sum + (Number(o.totalAmount) || Number(o.total) || 0), 0);

            let totalCost = 0;
            paidOrders.forEach((order: any) => {
                order.items.forEach((item: any) => {
                    const product = products.find((p: any) => p.id === item.productId);
                    if (product && product.bom) {
                        const productUnitCost = product.bom.reduce((acc: number, bomItem: any) => {
                            const material = materials.find((m: any) => m.id === bomItem.materialId);
                            return acc + (bomItem.quantity * (material?.cost || 0));
                        }, 0);
                        totalCost += productUnitCost * item.quantity;
                    }
                });
            });

            const netProfit = revenue - totalCost;
            const realMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

            // 2. Low Stock Logic (Products & Materials)
            const lowStockThreshold = 20;
            const lowStockItems: any[] = [];

            // Checks Materials
            materials.forEach((m: any) => {
                if (m.stock <= (m.minStock || lowStockThreshold)) {
                    lowStockItems.push({
                        id: m.id,
                        displayId: m.id,
                        name: m.name,
                        stock: m.stock,
                        image: 'https://images.unsplash.com/photo-1606914469725-e3966047a52f?q=80&w=200&auto=format&fit=crop', // Generic crate image
                        isMaterial: true,
                        unit: m.unit
                    });
                }
            });

            // Check Products
            products.forEach((p: any) => {
                if (p.weightVariants && p.weightVariants.length > 0) {
                    p.weightVariants.forEach((v: any) => {
                        if (v.stock < lowStockThreshold) {
                            lowStockItems.push({
                                ...p,
                                name: `${p.name} (${v.weight})`,
                                stock: v.stock,
                                displayId: `${p.id}-${v.weight}`,
                                isMaterial: false
                            });
                        }
                    });
                } else if (p.stock < lowStockThreshold) {
                    lowStockItems.push({
                        ...p,
                        displayId: p.id,
                        isMaterial: false,
                        unit: 'Adet'
                    });
                }
            });

            setStats({
                totalRevenue: revenue,
                totalOrders: orders.length,
                pendingOrders: orders.filter((o: any) => o.status === 'PENDING_PAYMENT' || o.status === 'pending').length,
                totalProducts: products.length,
                avgOrderValue: revenue > 0 ? revenue / paidOrders.length : 0,
                conversionRate: orders.length > 0 ? (paidOrders.length / orders.length) * 100 : 0,
                profitMargin: Math.round(realMargin),
                totalCost: totalCost,
                recentOrders: orders.slice(0, 6),
                lowStockProducts: lowStockItems.slice(0, 5),
                topProducts: products.slice(0, 3) // Mock best sellers
            });

        } catch (e) {
            toast.error('Dashboard verileri güncellenemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadDashboardData(); }, []);

    if (loading) return <div className="p-20 text-center font-black text-slate-200 animate-pulse">VERİ ANALİZİ YAPILIYOR...</div>;

    return (
        <div className="space-y-10 pb-20">
            {/* Header with Quick Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Satış Performansı</h1>
                    <p className="text-slate-500 mt-2 font-medium">BiesbiFındık mağazanızın gerçek zamanlı ticari analizi.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={loadDashboardData} className="p-4 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 shadow-sm">
                        <Zap className="w-5 h-5 text-amber-500" />
                    </button>
                    <button
                        onClick={() => window.location.href = '/admin/products'}
                        className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs hover:bg-black transition-all shadow-xl shadow-slate-900/20"
                    >
                        YENİ ÜRÜN & BOM EKLE
                    </button>
                </div>
            </div>

            {/* Primary Metrics Group */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    title="Toplam Ciro"
                    value={`${stats.totalRevenue.toLocaleString()} ₺`}
                    icon={<DollarSign />}
                    trend="+14.2%"
                    color="amber"
                />
                <MetricCard
                    title="Ort. Sepet Tutarı (AOV)"
                    value={`${Math.round(stats.avgOrderValue).toLocaleString()} ₺`}
                    icon={<TrendingUp />}
                    trend="+5.1%"
                    color="indigo"
                />
                <MetricCard
                    title="Dönüşüm Oranı"
                    value={`%${stats.conversionRate}`}
                    icon={<Target />}
                    trend="+1.2%"
                    color="emerald"
                />
                <MetricCard
                    title="Brüt Kar Marjı"
                    value={`%${stats.profitMargin}`}
                    icon={<Percent />}
                    trend="Sabit"
                    color="rose"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                {/* Son Satışlar Segmenti */}
                <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-200 shadow-xl overflow-hidden">
                    <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center">
                        <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                            <Clock className="w-6 h-6 text-amber-500" />
                            Canlı Sipariş Akışı
                        </h3>
                        <button
                            onClick={() => window.location.href = '/admin/orders'}
                            className="text-xs font-black text-indigo-600 hover:underline uppercase tracking-widest"
                        >
                            Tümünü Yönet
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                                <tr>
                                    <th className="px-10 py-5">Sipariş No</th>
                                    <th className="px-10 py-5">Müşteri / Lokasyon</th>
                                    <th className="px-10 py-5">Tutar</th>
                                    <th className="px-10 py-5">Durum</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {stats.recentOrders.map((order) => {
                                    const statusMap: any = {
                                        'PENDING_PAYMENT': 'ÖDEME BEKLİYOR',
                                        'PAID': 'HAZIRLANIYOR',
                                        'SHIPPED': 'KARGOLANDI',
                                        'DELIVERED': 'TESLİM EDİLDİ',
                                        'CANCELLED': 'İPTAL EDİLDİ',
                                        'pending': 'BEKLEMEDE',
                                        'processing': 'İŞLENİYOR'
                                    };
                                    const trStatus = statusMap[order.status] || order.status;

                                    return (
                                        <tr key={order.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => window.location.href = `/admin/orders/track/${order.id}`}>
                                            <td className="px-10 py-6">
                                                <span className="font-mono font-black text-indigo-500 hover:text-indigo-700 text-xs transition-colors">#{order.orderNumber || order.id.substring(0, 8)}</span>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="font-black text-slate-800 text-sm">{order.fullName || order.customerName}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase">{order.city || 'Belirtilmedi'}</div>
                                            </td>
                                            <td className="px-10 py-6 font-black text-slate-900">
                                                {(Number(order.totalAmount) || Number(order.total)).toLocaleString()} ₺
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${order.status === 'DELIVERED' || order.status === 'delivered' || order.status === 'PAID' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                    order.status === 'SHIPPED' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                        'bg-amber-50 text-amber-600 border-amber-100'
                                                    }`}>
                                                    {trStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Yan Panel: En Çok Satanlar & Kritik Stok */}
                <div className="space-y-10">

                    {/* Top Products Card */}
                    <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-[5rem] -mr-10 -mt-10"></div>
                        <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                            <Star className="w-6 h-6 text-amber-500" />
                            En Çok Satanlar
                        </h3>
                        <div className="space-y-6">
                            {stats.topProducts.map((p, i) => (
                                <div key={p.id} className="flex items-center gap-4 group cursor-pointer">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center font-black text-amber-500 border border-white/10">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <div className="font-black text-sm truncate w-40">{p.name}</div>
                                        <div className="text-[10px] text-slate-500 font-bold uppercase">{p.category}</div>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-emerald-500 ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Low Stock Alerts */}
                    <div className="bg-white rounded-[3rem] p-10 border border-slate-200 shadow-xl">
                        <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center gap-3">
                            <AlertTriangle className="w-6 h-6 text-red-500" />
                            Kritik Stok Uyarıları
                        </h3>
                        <div className="space-y-4">
                            {stats.lowStockProducts.length > 0 ? stats.lowStockProducts.map(p => (
                                <div key={p.displayId} className="flex items-center gap-4 p-4 bg-red-50/50 rounded-2xl border border-red-100">
                                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-red-200">
                                        <img src={p.image} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-black text-slate-800 text-sm truncate flex items-center gap-2">
                                            {p.name}
                                            {p.isMaterial && <span className="bg-amber-100 text-amber-600 text-[9px] px-1.5 py-0.5 rounded font-bold">HAMMADDE</span>}
                                        </div>
                                        <div className="text-[10px] text-red-600 font-black">Kalan: {p.stock} {p.unit || 'Adet'}</div>
                                    </div>
                                    <button
                                        onClick={() => window.location.href = p.isMaterial ? '/admin/erp' : '/admin/products'}
                                        className="p-2 bg-white text-red-500 rounded-xl shadow-sm hover:bg-red-500 hover:text-white transition-all"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            )) : (
                                <div className="p-10 text-center text-slate-300 italic font-medium">Stoklar güvende.</div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

function MetricCard({ title, value, icon, trend, color }: any) {
    const colorClasses: any = {
        amber: 'bg-amber-100 text-amber-600',
        indigo: 'bg-indigo-100 text-indigo-600',
        emerald: 'bg-emerald-100 text-emerald-600',
        rose: 'bg-rose-100 text-rose-600'
    };

    return (
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm ${colorClasses[color]}`}>
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
                <div className="flex items-baseline justify-between gap-2">
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{value}</span>
                    <span className="text-[10px] font-black text-emerald-500 flex items-center bg-emerald-50 px-2 py-1 rounded-lg">
                        <ArrowUpRight className="w-3 h-3" /> {trend}
                    </span>
                </div>
            </div>
        </div>
    );
}

