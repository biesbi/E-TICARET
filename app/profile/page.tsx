'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    User,
    ShoppingBag,
    Settings,
    LogOut,
    Package,
    ChevronRight,
    Clock,
    ShieldCheck,
    CreditCard,
    History as LucideHistory
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (!savedUser) {
            router.push('/login');
            return;
        }
        setUser(JSON.parse(savedUser));
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders/user');
            if (res.ok) {
                const data = await res.json();
                setOrders(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        document.cookie = 'user_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 py-12 md:py-20 px-4">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-4 gap-8">

                {/* Sol Menü */}
                <aside className="lg:col-span-1 space-y-4">
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 text-center">
                        <div className="w-24 h-24 bg-amber-600 rounded-full flex items-center justify-center text-white text-3xl font-black mx-auto mb-4 border-4 border-amber-50 shadow-lg">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-xl font-black text-slate-800">{user.name}</h2>
                        <p className="text-sm text-slate-400 font-medium mb-6">{user.email}</p>

                        <div className="bg-amber-50 rounded-2xl p-4 flex items-center justify-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-amber-600" />
                            <span className="text-[10px] font-black text-amber-800 uppercase tracking-widest">PRO ÜYE</span>
                        </div>
                    </div>

                    <nav className="bg-white rounded-[2.5rem] p-4 shadow-xl border border-slate-100 overflow-hidden">
                        {[
                            { icon: <ShoppingBag className="w-5 h-5" />, label: 'Siparişlerim', active: true },
                            { icon: <CreditCard className="w-5 h-5" />, label: 'Ödeme Yöntemleri', active: false },
                            { icon: <Settings className="w-5 h-5" />, label: 'Hesap Ayarları', active: false },
                        ].map((item, idx) => (
                            <button
                                key={idx}
                                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all font-bold ${item.active ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                <div className="flex items-center gap-3 text-sm">
                                    {item.icon}
                                    {item.label}
                                </div>
                                <ChevronRight className={`w-4 h-4 ${item.active ? 'text-white/50' : 'text-slate-300'}`} />
                            </button>
                        ))}

                        <div className="h-px bg-slate-100 my-4"></div>

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-bold text-sm"
                        >
                            <LogOut className="w-5 h-5" />
                            Güvenli Çıkış
                        </button>
                    </nav>
                </aside>

                {/* Sağ İçerik: Siparişler */}
                <main className="lg:col-span-3 space-y-8">
                    <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl border border-slate-100">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Siparişlerim</h1>
                                <p className="text-slate-500 font-medium">Toplam {orders.length} siparişiniz bulunuyor.</p>
                            </div>
                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 hover:text-slate-900 transition-colors cursor-pointer">
                                <LucideHistory className="w-6 h-6" />
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                                <div className="w-16 h-16 bg-slate-100 rounded-full mb-4"></div>
                                <div className="h-4 w-32 bg-slate-100 rounded"></div>
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                                <Package className="w-20 h-20 text-slate-200 mx-auto mb-4" />
                                <h3 className="text-xl font-black text-slate-800">Henüz siparişiniz yok</h3>
                                <p className="text-slate-400 mt-2">En taze fındıkları keşfetmeye ne dersiniz?</p>
                                <button
                                    onClick={() => router.push('/products')}
                                    className="mt-8 bg-amber-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-amber-600/20 hover:bg-amber-700 transition-all"
                                >
                                    ALIŞVERİŞE BAŞLA
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {orders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="bg-slate-50/50 rounded-[2rem] border border-slate-100 p-6 md:p-8 hover:shadow-xl transition-all duration-300 group"
                                    >
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                            <div className="flex items-center gap-6">
                                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                                                    📦
                                                </div>
                                                <div>
                                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                                        Sipariş No: #{order.orderNumber}
                                                    </div>
                                                    <div className="text-lg font-black text-slate-800">
                                                        {new Date(order.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Clock className="w-3 h-3 text-amber-600" />
                                                        <span className="text-[10px] font-black text-amber-600 uppercase tracking-tighter">
                                                            {order.status === 'PENDING_PAYMENT' ? 'BEKLEMEDE' : order.status === 'PAID' ? 'HAZIRLANIYOR' : 'TAMAMLANDI'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-0 pt-6 md:pt-0">
                                                <div className="text-right">
                                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 font-mono">Toplam</div>
                                                    <div className="text-xl font-black text-slate-900">{order.totalAmount.toLocaleString()} ₺</div>
                                                </div>
                                                <button
                                                    onClick={() => router.push(`/orders/track/${order.id}`)}
                                                    className="bg-white border border-slate-200 text-slate-900 px-6 py-4 rounded-2xl font-black text-xs hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                                >
                                                    DETAY / TAKİP
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
