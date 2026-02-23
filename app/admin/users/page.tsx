'use client';

import { useState, useEffect } from 'react';
import {
    Search,
    User,
    Mail,
    Phone,
    MapPin,
    BadgeCheck,
    ShoppingCart,
    CreditCard,
    MoreVertical,
    Clock,
    Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const loadUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/users');
            if (!res.ok) throw new Error('Veriler yüklenemedi');
            const data = await res.json();
            setUsers(data.users || []);
        } catch (e: any) {
            toast.error('Kullanıcılar getirilemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadUsers(); }, []);

    const filteredUsers = users.filter(u =>
        (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
        (u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
        (u.phone?.includes(searchTerm) || '')
    );

    const handleExport = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(users, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `biesbi_kullanicilar_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        toast.success('Dışa aktarma tamamlandı');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Kullanıcı Yönetimi</h1>
                    <p className="text-slate-500 mt-1">Kayıtlı müşterilerinizi detaylı olarak inceleyin.</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                >
                    <Download className="w-4 h-4" />
                    Dışa Aktar
                </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="İsim, e-posta veya telefon ile ara..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium text-slate-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-20 text-center text-slate-400 font-bold animate-pulse">Kullanıcı verileri yükleniyor...</div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-20 text-center">
                        <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <User className="w-10 h-10 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800">Kullanıcı Bulunamadı</h3>
                        <p className="text-slate-500 mt-2">Arama kriterlerinizi değiştirip tekrar deneyin.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto text-[14px]">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-slate-400 text-xs uppercase font-black tracking-widest">
                                <tr>
                                    <th className="px-8 py-5">Kullanıcı</th>
                                    <th className="px-8 py-5">İletişim</th>
                                    <th className="px-8 py-5">Adres / Konum</th>
                                    <th className="px-8 py-5 text-center">Durum</th>
                                    <th className="px-8 py-5 text-right">Harcama</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 italic">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-50/80 transition-all font-medium group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-400 text-xs uppercase border border-slate-200">
                                                    {user.name ? user.name.substring(0, 2) : 'UF'}
                                                </div>
                                                <div>
                                                    <div className="font-black text-slate-800 text-sm">{user.name || 'İsimsiz Kullanıcı'}</div>
                                                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {user.id.substring(0, 8)}...</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <Mail className="w-3 h-3 text-slate-400" />
                                                    {user.email}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <Phone className="w-3 h-3 text-slate-400" />
                                                    {user.phone !== '-' ? user.phone : <span className="text-slate-300 italic">Telefon yok</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-start gap-2 max-w-[200px]">
                                                <MapPin className="w-3 h-3 text-slate-400 mt-1 shrink-0" />
                                                <div className="text-xs text-slate-600 line-clamp-2">
                                                    {user.address !== '-' ? user.address : <span className="text-slate-300 italic">Adres yok</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${user.role === 'admin'
                                                        ? 'bg-purple-50 text-purple-600 border border-purple-100'
                                                        : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                    }`}>
                                                    {user.role === 'admin' ? 'YÖNETİCİ' : 'MÜŞTERİ'}
                                                </span>
                                                <div className="text-[9px] text-slate-400 font-bold flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="font-black text-slate-900 text-base">
                                                {user.totalSpend > 0 ? `${user.totalSpend.toLocaleString()} ₺` : '-'}
                                            </div>
                                            <div className="text-[10px] text-slate-400 uppercase font-bold mt-1 flex items-center justify-end gap-1">
                                                <ShoppingCart className="w-3 h-3" />
                                                {user.ordersCount} Sipariş
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
