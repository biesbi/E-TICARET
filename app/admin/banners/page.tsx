
'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Trash2, Edit3, Image as ImageIcon, Video,
    ChevronUp, ChevronDown, Save, X, Layout,
    Type, AlignLeft, ExternalLink, RefreshCw, Link as LinkIcon
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Banner } from '@/lib/types';

export default function AdminBannersPage() {
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Partial<Banner> | null>(null);

    const loadBanners = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/banners');
            if (res.ok) {
                const data = await res.json();
                setBanners(data);
            }
        } catch (e) {
            toast.error('Bannerlar yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadBanners(); }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const method = editingBanner?.id ? 'PUT' : 'POST';
            const res = await fetch('/api/admin/banners', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingBanner)
            });

            if (res.ok) {
                toast.success(editingBanner?.id ? 'Banner güncellendi' : 'Yeni banner eklendi');
                setIsModalOpen(false);
                loadBanners();
            }
        } catch (e) {
            toast.error('İşlem başarısız');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bu bannerı silmek istediğinize emin misiniz?')) return;
        try {
            const res = await fetch('/api/admin/banners', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            if (res.ok) {
                toast.success('Banner silindi');
                loadBanners();
            }
        } catch (e) {
            toast.error('Silme işlemi başarısız');
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setEditingBanner({ ...editingBanner, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleMove = async (id: string, direction: 'up' | 'down') => {
        const index = banners.findIndex(b => b.id === id);
        if ((direction === 'up' && index === 0) || (direction === 'down' && index === banners.length - 1)) return;

        const newBanners = [...banners];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newBanners[index], newBanners[swapIndex]] = [newBanners[swapIndex], newBanners[index]];

        // Update orders
        const updatedBanners = newBanners.map((b, i) => ({ ...b, order: i + 1 }));

        try {
            const res = await fetch('/api/admin/banners', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reorder: updatedBanners })
            });

            if (res.ok) {
                setBanners(updatedBanners);
                toast.success('Sıralama güncellendi');
            }
        } catch (e) {
            toast.error('Sıralama değiştirilemedi');
        }
    };

    return (
        <div className="space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                        <Layout className="w-10 h-10 text-amber-500" />
                        Vitrin & Banner Yönetimi
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Anasayfadaki sürgülü bannerları, videoları ve duyuruları yönetin.</p>
                </div>
                <button
                    onClick={() => { setEditingBanner({ title: '', subtitle: '', buttonText: 'Hemen Keşfet', buttonLink: '/products' }); setIsModalOpen(true); }}
                    className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-slate-900/20 hover:bg-black active:scale-95"
                >
                    <Plus className="w-6 h-6" />
                    YENİ BANNER EKLE
                </button>
            </div>

            {loading ? (
                <div className="p-20 text-center text-slate-400 font-bold animate-pulse">Bannerlar yükleniyor...</div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {banners.map((banner) => (
                        <div key={banner.id} className="bg-white rounded-[3rem] border border-slate-200 overflow-hidden shadow-xl group hover:shadow-2xl transition-all duration-500">
                            <div className="relative h-64 bg-slate-900 overflow-hidden">
                                {banner.video ? (
                                    <video src={banner.video} autoPlay muted loop className="w-full h-full object-cover opacity-50" />
                                ) : (
                                    <img src={banner.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="" />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent p-8 flex flex-col justify-end">
                                    <h3 className="text-2xl font-black text-white leading-tight">{banner.title}</h3>
                                    <p className="text-slate-300 text-sm mt-2 line-clamp-1">{banner.subtitle}</p>
                                </div>
                                <div className="absolute top-6 right-6 flex gap-2">
                                    <button
                                        onClick={() => { setEditingBanner(banner); setIsModalOpen(true); }}
                                        className="p-3 bg-white/20 backdrop-blur-md text-white rounded-2xl hover:bg-white hover:text-slate-900 transition-all border border-white/20"
                                    >
                                        <Edit3 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(banner.id)}
                                        className="p-3 bg-red-500/20 backdrop-blur-md text-red-200 rounded-2xl hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                {banner.video && (
                                    <div className="absolute top-6 left-6 bg-amber-500 text-slate-900 p-2 rounded-xl border border-amber-400">
                                        <Video className="w-4 h-4" />
                                    </div>
                                )}
                            </div>
                            <div className="p-8 flex items-center justify-between bg-slate-50/50">
                                <div className="flex gap-4">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sıra</span>
                                        <span className="font-black text-slate-700">#{banner.order || 1}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Buton</span>
                                        <span className="font-black text-amber-600">{banner.buttonText}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleMove(banner.id, 'up')}
                                        disabled={banners.indexOf(banner) === 0}
                                        className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        <ChevronUp className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleMove(banner.id, 'down')}
                                        disabled={banners.indexOf(banner) === banners.length - 1}
                                        className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        <ChevronDown className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Banner Editor Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-300">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row h-fit max-h-[90vh]">

                        <div className="md:w-[400px] bg-slate-50 p-10 border-r border-slate-100 flex flex-col items-center shrink-0">
                            <div className="w-full relative aspect-[4/5] bg-slate-900 rounded-[2.5rem] mb-8 overflow-hidden shadow-2xl group border-4 border-white">
                                {/* Preview Background */}
                                {editingBanner?.video ? (
                                    <video src={editingBanner.video} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover opacity-60" />
                                ) : editingBanner?.image ? (
                                    <img src={editingBanner.image} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="" />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 bg-slate-100">
                                        <ImageIcon className="w-12 h-12 mb-2 opacity-20" />
                                        <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Medya Seçilmedi</span>
                                    </div>
                                )}

                                {/* Preview Overlay Content */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-10">
                                    <h4 className="text-xl font-black text-white mb-2 leading-tight drop-shadow-lg">
                                        {editingBanner?.title || 'Başlık Buraya'}
                                    </h4>
                                    <p className="text-[9px] text-slate-200 mb-4 line-clamp-2 px-4 drop-shadow-md">
                                        {editingBanner?.subtitle || 'Açıklama metni burada görünecek.'}
                                    </p>
                                    <div className="bg-white text-slate-900 px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg">
                                        {editingBanner?.buttonText || 'BUTON'}
                                    </div>
                                </div>

                                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer z-20 backdrop-blur-sm">
                                    <RefreshCw className="w-10 h-10 text-white animate-reverse-spin" />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </label>
                            </div>
                            <p className="text-[10px] font-bold text-slate-400 text-center uppercase leading-relaxed tracking-wider">
                                <span className="text-amber-500">CANLI ÖNİZLEME</span> <br />
                                Sitede görünecek gerçek görünüm budur.
                            </p>
                        </div>

                        <div className="flex-1 p-10 lg:p-14 overflow-y-auto no-scrollbar">
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Vitrin Düzenle</h2>
                                    <p className="text-slate-400">Banner başlığı, açıklaması ve yönlendirme ayarları.</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-4 bg-slate-50 text-slate-400 hover:bg-slate-100 rounded-2xl">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="space-y-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <Type className="w-3 h-3" /> Ana Başlık (Video/Görsel Üzeri)
                                    </label>
                                    <input
                                        required
                                        value={editingBanner?.title || ''}
                                        onChange={e => setEditingBanner({ ...editingBanner, title: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-800 text-lg"
                                        placeholder="Örn: Başiskele'nin Efsane Lezzetleri"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <AlignLeft className="w-3 h-3" /> Alt Açıklama Yazısı
                                    </label>
                                    <textarea
                                        required
                                        value={editingBanner?.subtitle || ''}
                                        onChange={e => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-medium text-slate-700 h-24 resize-none"
                                        placeholder="Kısa bir tanıtım cümlesi yazın..."
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Buton Metni</label>
                                        <input
                                            value={editingBanner?.buttonText || ''}
                                            onChange={e => setEditingBanner({ ...editingBanner, buttonText: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold"
                                            placeholder="Şimdi Al"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Buton Linki (URL)</label>
                                        <div className="relative">
                                            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                                            <input
                                                value={editingBanner?.buttonLink || ''}
                                                onChange={e => setEditingBanner({ ...editingBanner, buttonLink: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-100 pl-12 pr-4 py-4 rounded-2xl font-bold"
                                                placeholder="/products"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <Video className="w-3 h-3" /> Arkaplan Video Linki (Opsiyonel)
                                    </label>
                                    <input
                                        value={editingBanner?.video || ''}
                                        onChange={e => setEditingBanner({ ...editingBanner, video: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-mono text-xs text-slate-500"
                                        placeholder="https://example.com/video.mp4"
                                    />
                                </div>

                                <div className="flex gap-4 pt-10 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 p-5 rounded-2xl font-black text-slate-400 hover:bg-slate-50 transition-all uppercase tracking-widest text-xs"
                                    >
                                        VAZGEÇ
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-[2] bg-slate-900 text-white p-5 rounded-2xl font-black text-xs hover:bg-black transition-all shadow-xl shadow-slate-900/20 active:scale-95 uppercase tracking-widest flex items-center justify-center gap-2"
                                    >
                                        <Save className="w-4 h-4" />
                                        AYARLARI KAYDET VE YAYINLA
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

