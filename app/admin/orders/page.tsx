'use client';

import { useState, useEffect } from 'react';
import {
    Search,
    Filter,
    Download,
    Eye,
    Truck,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Clock,
    MoreVertical,
    ExternalLink,
    ChevronLeft,
    ChevronRight,
    X,
    Printer
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);
    const [selectedOrderForShipping, setSelectedOrderForShipping] = useState<any>(null);
    const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);

    const loadOrders = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/orders?page=${page}&search=${searchTerm}&status=${activeFilter}`);
            if (!res.ok) throw new Error('Yüklenemedi');
            const data = await res.json();
            setOrders(data.orders || []);
            setTotalPages(data.totalPages || 1);
            setTotalOrders(data.total || 0);
        } catch (e: any) {
            toast.error('Siparişler getirilemedi');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, newStatus: string, trackNo?: string, carrier?: string) => {
        try {
            const res = await fetch('/api/admin/orders', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id,
                    status: newStatus,
                    trackingNumber: trackNo,
                    shippingCarrier: carrier
                })
            });

            if (res.ok) {
                toast.success('Durum güncellendi');
                loadOrders();
            }
        } catch (e) {
            toast.error('Hata oluştu');
        }
    };

    useEffect(() => { loadOrders(); }, [page, activeFilter]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (page !== 1) setPage(1);
            else loadOrders();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Filter logic removed from frontend as it's now backend-driven
    const filteredOrders = orders;

    const handleExport = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(orders, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `biesbi_siparisler_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        toast.success('Dışa aktarma tamamlandı');
    };

    const handlePrintLabel = (order: any) => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Kargo Etiketi - ${order.orderNumber}</title>
                <style>
                    body { font-family: 'Inter', sans-serif; padding: 20px; max-width: 400px; margin: 0 auto; border: 2px dashed #000; }
                    .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
                    .logo { font-size: 24px; font-weight: 900; }
                    .section { margin-bottom: 20px; }
                    .label { font-size: 10px; text-transform: uppercase; color: #666; font-weight: bold; margin-bottom: 5px; }
                    .value { font-size: 14px; font-weight: bold; }
                    .items { margin-top: 20px; border-top: 1px solid #ccc; padding-top: 10px; }
                    .item { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px; }
                    .footer { margin-top: 30px; text-align: center; font-size: 10px; border-top: 1px solid #000; padding-top: 10px; }
                    @media print { body { border: none; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="logo">biesbifındık</div>
                    <div style="font-size: 10px; letter-spacing: 2px;">PREMIUM SELECTION</div>
                </div>

                <div class="section">
                    <div class="label">ALICI (MÜŞTERİ)</div>
                    <div class="value">${order.fullName}</div>
                    <div style="font-size: 12px;">${order.phone}</div>
                    <div style="font-size: 12px; margin-top: 5px;">${order.address}</div>
                    <div style="font-size: 12px; font-weight: bold;">${order.city}</div>
                </div>

                <div class="section">
                    <div class="label">SİPARİŞ DETAYI</div>
                    <div class="value">#${order.orderNumber}</div>
                    <div style="font-size: 11px;">Tarih: ${new Date(order.createdAt).toLocaleDateString('tr-TR')}</div>
                </div>

                <div class="items">
                    <div class="label" style="margin-bottom: 10px;">PAKET İÇERİĞİ</div>
                    ${order.items.map((item: any) => `
                        <div class="item">
                            <span>${item.name} ${item.variant ? `(${item.variant})` : ''}</span>
                            <span>x${item.quantity}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="footer">
                    Teşekkürler! Afiyet olsun.<br>
                    www.biesbifindik.com
                </div>

                <script>
                    window.onload = function() { window.print(); }
                </script>
            </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Sipariş Yönetimi</h1>
                    <p className="text-slate-500 mt-1">Müşteri taleplerini buradan yönetebilirsiniz.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                    >
                        <Download className="w-4 h-4" />
                        Dışa Aktar
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 rounded-xl font-bold text-slate-900 transition-all shadow-lg shadow-amber-500/20">
                        Toplu İşlem
                    </button>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white p-4 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Sipariş no, isim veya e-posta ile ara..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium text-slate-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 font-bold text-xs">
                    {['ALL', 'PENDING_PAYMENT', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setActiveFilter(f)}
                            className={`px-4 py-3 rounded-2xl whitespace-nowrap transition-all border ${activeFilter === f
                                ? 'bg-slate-900 border-slate-900 text-white shadow-lg'
                                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                                }`}
                        >
                            {(() => {
                                switch (f) {
                                    case 'ALL': return 'Tümü';
                                    case 'PENDING_PAYMENT': return 'Ödeme Bekliyor';
                                    case 'PAID': return 'Hazırlanıyor';
                                    case 'SHIPPED': return 'Kargolandı';
                                    case 'DELIVERED': return 'Teslim Edildi';
                                    case 'CANCELLED': return 'İptal Edildi';
                                    default: return f;
                                }
                            })()}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-20 text-center text-slate-400 font-bold animate-pulse">Siparişler yükleniyor...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="p-20 text-center">
                        <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="w-10 h-10 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800">Sipariş Bulunamadı</h3>
                        <p className="text-slate-500 mt-2">Arama kriterlerinizi değiştirip tekrar deneyin.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto text-[14px]">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-slate-400 text-xs uppercase font-black tracking-widest">
                                <tr>
                                    <th className="px-8 py-5">Sipariş</th>
                                    <th className="px-8 py-5">Müşteri Detayı</th>
                                    <th className="px-8 py-5 text-right">Tutar</th>
                                    <th className="px-8 py-5 text-center">Durum</th>
                                    <th className="px-8 py-5 text-right">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 italic">
                                {filteredOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50/80 transition-all font-medium group">
                                        <td className="px-8 py-5">
                                            <div
                                                onClick={() => window.location.href = `/admin/orders/track/${order.id}`}
                                                className="font-mono font-black text-slate-300 hover:text-amber-500 cursor-pointer transition-colors w-fit"
                                            >
                                                #{order.orderNumber}
                                            </div>
                                            <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(order.createdAt).toLocaleDateString('tr-TR')}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="font-black text-slate-800">{order.fullName}</div>
                                            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                                {order.phone}
                                                <span className="text-slate-200">|</span>
                                                {order.city}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="font-black text-slate-900 text-lg">{Number(order.totalAmount).toLocaleString()} ₺</div>
                                            <div className="text-[10px] text-emerald-600 font-black uppercase">KDV DAHİL</div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <StatusChip status={order.status} />
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        if (val === 'SHIPPED') {
                                                            setSelectedOrderForShipping(order);
                                                            setIsShippingModalOpen(true);
                                                        } else {
                                                            updateStatus(order.id, val);
                                                        }
                                                    }}
                                                    className="text-xs bg-slate-100 hover:bg-slate-200 border-none rounded-xl p-2.5 font-black text-slate-700 outline-none transition-all cursor-pointer"
                                                >
                                                    <option value="PENDING_PAYMENT">BEKLEMEDE</option>
                                                    <option value="PAID">HAZIRLANIYOR</option>
                                                    <option value="SHIPPED">KARGOLANDI</option>
                                                    <option value="DELIVERED">TESLİM EDİLDİ</option>
                                                    <option value="CANCELLED">İPTAL</option>
                                                </select>
                                                <button onClick={() => handlePrintLabel(order)} className="p-2.5 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-900" title="Etiket Yazdır">
                                                    <Printer className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => window.location.href = `/admin/orders/track/${order.id}`}
                                                    className="p-2.5 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-indigo-600"
                                                    title="Detay Görüntüle"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between text-sm font-bold text-slate-500">
                    <div>Toplam {totalOrders} sipariş listelendi</div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="p-2 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition-all disabled:opacity-30"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <span className="px-3">{page} / {totalPages}</span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="p-2 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition-all disabled:opacity-30"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
            {/* Shipping Modal */}
            {isShippingModalOpen && selectedOrderForShipping && (
                <ShippingModal
                    order={selectedOrderForShipping}
                    onClose={() => {
                        setIsShippingModalOpen(false);
                        setSelectedOrderForShipping(null);
                    }}
                    onConfirm={(carrier, trackNo) => {
                        updateStatus(selectedOrderForShipping.id, 'SHIPPED', trackNo, carrier);
                        setIsShippingModalOpen(false);
                        setSelectedOrderForShipping(null);
                    }}
                />
            )}
        </div>
    );
}

function ShippingModal({ order, onClose, onConfirm }: { order: any, onClose: () => void, onConfirm: (carrier: string, trackNo: string) => void }) {
    const [carrier, setCarrier] = useState('Yurtiçi Kargo');
    const [trackNo, setTrackNo] = useState('');

    const carriers = [
        "Yurtiçi Kargo", "Aras Kargo", "MNG Kargo", "PTT Kargo",
        "Sürat Kargo", "Hepsijet", "Trendyol Express", "UPS Türkiye",
        "DHL Türkiye", "Fedex", "Jetizz", "KargoTürk", "Kolay Gelsin"
    ];

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-black text-slate-800">Kargoya Ver</h3>
                        <p className="text-xs text-slate-400 font-bold mt-1">SİPARİŞ: #{order.orderNumber}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-all">
                        <X className="w-6 h-6 text-slate-400" />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kargo Firması</label>
                        <select
                            value={carrier}
                            onChange={(e) => setCarrier(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700"
                        >
                            {carriers.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Takip Numarası</label>
                        <input
                            type="text"
                            placeholder="Örn: 1234567890"
                            value={trackNo}
                            onChange={(e) => setTrackNo(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
                            autoFocus
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 py-4 rounded-2xl font-black text-xs text-slate-400 hover:bg-slate-50 transition-all"
                        >
                            İPTAL
                        </button>
                        <button
                            onClick={() => onConfirm(carrier, trackNo)}
                            disabled={!trackNo}
                            className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-black text-xs hover:bg-black transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50"
                        >
                            GÖNDERİMİ ONAYLA
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatusChip({ status }: { status: string }) {
    const configs: any = {
        PENDING_PAYMENT: { label: 'ÖDEME BEKLİYOR', color: 'bg-amber-50 text-amber-600 border-amber-200', icon: <Clock className="w-3 h-3" /> },
        PAID: { label: 'HAZIRLANIYOR', color: 'bg-indigo-50 text-indigo-600 border-indigo-200', icon: <CheckCircle2 className="w-3 h-3" /> },
        SHIPPED: { label: 'KARGOLANDI', color: 'bg-purple-50 text-purple-600 border-purple-200', icon: <Truck className="w-3 h-3" /> },
        DELIVERED: { label: 'TESLİM EDİLDİ', color: 'bg-emerald-50 text-emerald-600 border-emerald-200', icon: <CheckCircle2 className="w-3 h-3" /> },
        CANCELLED: { label: 'İPTAL EDİLDİ', color: 'bg-red-50 text-red-600 border-red-200', icon: <XCircle className="w-3 h-3" /> }
    };

    const config = configs[status] || { label: status, color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <AlertCircle className="w-3 h-3" /> };

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest border shadow-sm ${config.color}`}>
            {config.icon}
            {config.label}
        </span>
    );
}
