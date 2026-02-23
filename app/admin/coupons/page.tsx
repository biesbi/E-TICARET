
'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit3, Trash2, Tag, Calendar,
    Percent, DollarSign, CheckCircle, XCircle, X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Coupon {
    id: string;
    code: string;
    discount: number;
    type: 'percentage' | 'fixed';
    expiry: string;
    active: boolean;
    createdAt?: string;
}

export default function AdminCouponsPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);

    const loadCoupons = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/coupons');
            const data = await res.json();
            setCoupons(data.coupons || []);
        } catch (e) {
            toast.error('Kuponlar yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadCoupons(); }, []);

    const handleOpenModal = (coupon?: Coupon) => {
        if (coupon) {
            setEditingCoupon({ ...coupon });
        } else {
            setEditingCoupon({
                type: 'percentage',
                active: true,
                expiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
            });
        }
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!editingCoupon?.code || !editingCoupon?.discount || !editingCoupon?.expiry) {
            toast.error('Lütfen tüm zorunlu alanları doldurun');
            return;
        }

        const method = editingCoupon.id ? 'PUT' : 'POST';
        try {
            const res = await fetch('/api/coupons', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingCoupon)
            });

            if (res.ok) {
                toast.success(editingCoupon.id ? 'Kupon güncellendi' : 'Kupon oluşturuldu');
                setIsModalOpen(false);
                loadCoupons();
            } else {
                const data = await res.json();
                toast.error(data.error || 'İşlem başarısız');
            }
        } catch (e) {
            toast.error('Bir hata oluştu');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bu kuponu silmek istediğinize emin misiniz?')) return;

        try {
            const res = await fetch('/api/coupons', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });

            if (res.ok) {
                toast.success('Kupon silindi');
                loadCoupons();
            }
        } catch (e) {
            toast.error('Silme işlemi başarısız');
        }
    };

    const filteredCoupons = coupons.filter(c =>
        c.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 space-y-8 min-h-screen bg-slate-50">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>

                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tighter flex items-center gap-3">
                        <Tag className="w-10 h-10 text-amber-600" />
                        KUPON YÖNETİMİ
                    </h1>
                    <p className="text-slate-400 font-bold text-sm mt-1 uppercase tracking-widest">
                        İndirim kodlarını ve kampanyaları düzenleyin
                    </p>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Kupon ara..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-bold text-sm"
                        />
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        className="bg-slate-900 text-white p-4 rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-900/20 active:scale-95 flex items-center gap-2 font-black text-xs uppercase tracking-widest"
                    >
                        <Plus className="w-5 h-5" />
                        YENİ KUPON
                    </button>
                </div>
            </div>

            {/* Coupons Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    [...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white h-48 rounded-[2rem] animate-pulse border border-slate-100"></div>
                    ))
                ) : filteredCoupons.map((coupon) => (
                    <div key={coupon.id} className="bg-white p-6 rounded-[2rem] shadow-lg border border-slate-100 hover:shadow-2xl transition-all group relative overflow-hidden">
                        <div className={`absolute top-0 right-0 p-8 opacity-5 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform`}>
                            {coupon.type === 'percentage' ? <Percent size={120} /> : <DollarSign size={120} />}
                        </div>

                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100">
                                <span className="font-black text-amber-700 text-xl tracking-tighter uppercase">{coupon.code}</span>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleOpenModal(coupon)}
                                    className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                >
                                    <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(coupon.id)}
                                    className="p-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                {coupon.type === 'percentage' ? (
                                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-black">%</div>
                                ) : (
                                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-black">₺</div>
                                )}
                                <div>
                                    <p className="text-2xl font-black text-slate-800 leading-none">
                                        {coupon.discount}{coupon.type === 'percentage' ? '%' : ' ₺'}
                                    </p>
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">İndirim Miktarı</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                <div className="flex items-center gap-2 text-slate-400">
                                    <Calendar className="w-4 h-4" />
                                    <span className="text-xs font-bold">{new Date(coupon.expiry).toLocaleDateString('tr-TR')}</span>
                                </div>
                                <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${coupon.active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                    }`}>
                                    {coupon.active ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                    {coupon.active ? 'Aktif' : 'Pasif'}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Coupon Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">
                                {editingCoupon?.id ? 'Kuponu Düzenle' : 'Yeni Kupon Oluştur'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-3 bg-white text-slate-400 rounded-2xl hover:text-slate-900 shadow-sm transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Kupon Kodu</label>
                                <input
                                    type="text"
                                    value={editingCoupon?.code || ''}
                                    onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                                    className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-black text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all"
                                    placeholder="Örn: YAZ2026"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">İndirim Türü</label>
                                    <select
                                        value={editingCoupon?.type || 'percentage'}
                                        onChange={(e) => setEditingCoupon({ ...editingCoupon, type: e.target.value as any })}
                                        className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all appearance-none"
                                    >
                                        <option value="percentage">Yüzde (%)</option>
                                        <option value="fixed">Sabit Tutar (₺)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Miktar</label>
                                    <input
                                        type="number"
                                        value={editingCoupon?.discount || ''}
                                        onChange={(e) => setEditingCoupon({ ...editingCoupon, discount: parseFloat(e.target.value) })}
                                        className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-black text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-mono"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6 items-end">
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Geçerlilik Tarihi</label>
                                    <input
                                        type="date"
                                        value={editingCoupon?.expiry || ''}
                                        onChange={(e) => setEditingCoupon({ ...editingCoupon, expiry: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all"
                                    />
                                </div>
                                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 h-[62px]">
                                    <input
                                        type="checkbox"
                                        id="coupon-active"
                                        checked={editingCoupon?.active || false}
                                        onChange={(e) => setEditingCoupon({ ...editingCoupon, active: e.target.checked })}
                                        className="w-5 h-5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                                    />
                                    <label htmlFor="coupon-active" className="text-sm font-black text-slate-600 uppercase tracking-widest cursor-pointer">Kupon Aktif</label>
                                </div>
                            </div>

                            <button
                                onClick={handleSave}
                                className="w-full bg-slate-900 text-white font-black py-5 rounded-3xl mt-4 hover:bg-black transition-all shadow-2xl shadow-slate-900/30 active:scale-95 text-sm uppercase tracking-widest"
                            >
                                {editingCoupon?.id ? 'DEĞİŞİKLİKLERİ KAYDET' : 'KUPON OLUŞTUR'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

