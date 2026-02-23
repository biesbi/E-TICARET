
'use client';

import { useState, useEffect } from 'react';
import {
    Save, RefreshCw, Globe, Layers, Tag,
    Trash2, Plus, Layout, Palette, Phone,
    Mail, MapPin, Search, ShieldCheck
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminSettingsPage() {
    const [settings, setSettings] = useState<any>({
        siteName: 'biesbifındık',
        categories: [],
        materialTypes: [],
        materialKinds: [],
        units: [],
        contact: {
            phone: '',
            email: '',
            address: 'Başiskele, Kocaeli'
        }
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadSettings = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/settings');
            if (res.ok) {
                const data = await res.json();
                setSettings(data);
            }
        } catch (e) {
            toast.error('Ayarlar yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadSettings(); }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });
            if (res.ok) {
                toast.success('Ayarlar başarıyla kaydedildi');
            }
        } catch (e) {
            toast.error('Kayıt sırasında bir hata oluştu');
        } finally {
            setSaving(false);
        }
    };

    const addItem = (key: string, val: any) => {
        setSettings({ ...settings, [key]: [...settings[key], val] });
    };

    const removeItem = (key: string, index: number) => {
        setSettings({ ...settings, [key]: settings[key].filter((_: any, i: number) => i !== index) });
    };

    return (
        <div className="space-y-10 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                        <Globe className="w-10 h-10 text-indigo-600" />
                        Sistem & Parametrik Ayarlar
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Site adı, kategoriler, malzeme tipleri ve global parametreleri yönetin.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-[2rem] font-black transition-all shadow-2xl shadow-slate-900/20 hover:bg-black active:scale-95 disabled:opacity-70"
                >
                    {saving ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                    TÜM DEĞİŞİKLİKLERİ KAYDET
                </button>
            </div>

            {loading ? (
                <div className="p-20 text-center animate-pulse font-black text-slate-300">AYARLAR YÜKLENİYOR...</div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                    {/* Temel Bilgiler */}
                    <div className="lg:col-span-2 space-y-10">
                        <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl space-y-8">
                            <div className="flex items-center gap-3 mb-4">
                                <ShieldCheck className="w-8 h-8 text-amber-500" />
                                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Kurumsal Kimlik Ayarları</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Site Başlığı / Marka Adı</label>
                                    <input
                                        value={settings.siteName}
                                        onChange={e => setSettings({ ...settings, siteName: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl font-black text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">İletişim E-Posta</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
                                        <input
                                            value={settings.contact?.email}
                                            onChange={e => setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })}
                                            className="w-full bg-slate-50 border border-slate-100 pl-12 pr-4 py-5 rounded-3xl font-bold"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>


                    </div>

                    {/* Sağ Sütun: Kategoriler & Global Tema */}
                    <div className="space-y-10">
                        <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <Tag className="w-6 h-6 text-amber-500" />
                                    <h3 className="text-xl font-black text-slate-800">Kategoriler</h3>
                                </div>
                                <button
                                    onClick={() => {
                                        const name = prompt('Kategori Adı:');
                                        if (name) addItem('categories', { id: name.toLowerCase().replace(' ', '-'), name });
                                    }}
                                    className="p-2 bg-amber-50 text-amber-600 rounded-xl"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="space-y-3">
                                {settings.categories.map((cat: any, i: number) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                            <span className="font-black text-slate-700 uppercase text-xs tracking-tighter">{cat.name}</span>
                                        </div>
                                        {cat.id !== 'all' && (
                                            <button onClick={() => removeItem('categories', i)} className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Material Types */}
                        <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <Layers className="w-6 h-6 text-indigo-500" />
                                    <h3 className="text-xl font-black text-slate-800">Malzeme Tipleri</h3>
                                </div>
                                <button
                                    onClick={() => {
                                        const val = prompt('Yeni Tip (Örn: Hammadde):');
                                        if (val) addItem('materialTypes', val);
                                    }}
                                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="space-y-2">
                                {(settings.materialTypes || []).map((t: string, i: number) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group hover:bg-slate-100 transition-colors">
                                        <span className="font-bold text-slate-600 text-xs uppercase">{t}</span>
                                        <button onClick={() => removeItem('materialTypes', i)} className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Material Kinds */}
                        <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <Tag className="w-6 h-6 text-emerald-500" />
                                    <h3 className="text-xl font-black text-slate-800">Malzeme Türleri</h3>
                                </div>
                                <button
                                    onClick={() => {
                                        const val = prompt('Yeni Tür (Örn: Organik):');
                                        if (val) addItem('materialKinds', val);
                                    }}
                                    className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="space-y-2">
                                {(settings.materialKinds || []).map((k: string, i: number) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group hover:bg-slate-100 transition-colors">
                                        <span className="font-bold text-slate-600 text-xs uppercase">{k}</span>
                                        <button onClick={() => removeItem('materialKinds', i)} className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Units */}
                        <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <Tag className="w-6 h-6 text-slate-500" />
                                    <h3 className="text-xl font-black text-slate-800">Birimler</h3>
                                </div>
                                <button
                                    onClick={() => {
                                        const val = prompt('Yeni Birim (Örn: Koli):');
                                        if (val) addItem('units', val); // Note: settings.units might need to be initialized in useState
                                    }}
                                    className="p-2 bg-slate-100 text-slate-600 rounded-xl"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="space-y-2">
                                {(settings.units || []).map((u: string, i: number) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group hover:bg-slate-100 transition-colors">
                                        <span className="font-bold text-slate-600 text-xs uppercase">{u}</span>
                                        <button onClick={() => removeItem('units', i)} className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="bg-slate-900 rounded-[3rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
                            <h4 className="text-lg font-black mb-4 flex items-center gap-2">
                                <Palette className="w-5 h-5 text-indigo-400" />
                                Gelişmiş Özelleştirme
                            </h4>
                            <p className="text-slate-400 text-sm mb-6 font-medium">Bu bölümdeki her değişiklik tüm sistemdeki seçim kutularını ve filtreleri anlık olarak etkiler. Veri tutarlılığı için dikkatli değiştirin.</p>
                            <ul className="space-y-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div> Dinamik Form Populasyonu</li>
                                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div> Senkronize Filtreler</li>
                                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div> Global Marka Yönetimi</li>
                            </ul>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}

