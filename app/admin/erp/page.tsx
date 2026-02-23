
'use client';

import { useState, useEffect } from 'react';
import {
    Package,
    Layers,
    Plus,
    Edit,
    Trash2,
    AlertCircle,
    TrendingDown,
    Save,
    X,
    Calculator,
    BarChart3,
    Zap,
    Info,
    Coins,
    Settings as SettingsIcon
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ERPDashboardPage() {
    const [materials, setMaterials] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'materials' | 'products' | 'operations' | 'financials' | 'definitions'>('materials');

    // Packaging State
    const [selectedProductForPkg, setSelectedProductForPkg] = useState<any>(null);
    const [pkgQuantity, setPkgQuantity] = useState(1);
    const [isPkgExecuting, setIsPkgExecuting] = useState(false);

    // Product Form & BOM State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>({
        name: '',
        price: 0,
        stock: 0,
        category: '',
        weight: '',
        description: '',
        image: '',
        bom: []
    });
    const [tempBOM, setTempBOM] = useState<any[]>([]);
    const [newBOMItem, setNewBOMItem] = useState<{ materialId: string, quantity: number }>({ materialId: '', quantity: 0 });

    // Material Form State
    const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
    const [editingMaterial, setEditingMaterial] = useState<any>(null);
    const [materialFormData, setMaterialFormData] = useState({
        name: '',
        unit: 'kg',
        stock: 0,
        minStock: 10,
        cost: 0,
        type: '',
        category: '',
        variant: '',
        smartCode: ''
    });

    // Definitions State
    const [newMaterialTypeName, setNewMaterialTypeName] = useState('');
    const [newMaterialCategoryName, setNewMaterialCategoryName] = useState('');
    const [newUnitName, setNewUnitName] = useState('');
    const [newVariantName, setNewVariantName] = useState(''); // New state for variant

    const loadData = async () => {
        setLoading(true);
        try {
            const [mRes, pRes, sRes] = await Promise.all([
                fetch('/api/admin/materials'),
                fetch('/api/products'),
                fetch('/api/admin/settings')
            ]);

            const mData = await mRes.json();
            const pData = await pRes.json();
            const sData = await sRes.json();

            setMaterials(mData.materials || []);
            setProducts(pData.products || []);
            setMaterials(mData.materials || []);
            setProducts(pData.products || []);
            setSettings(sData || { materialTypes: [], materialKinds: [], units: [], variants: [] });
        } catch (e) {
            toast.error('Veriler yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const generateSmartCode = (type: string, category: string, variant: string) => {
        const p1 = type ? type.substring(0, 3).toUpperCase() : 'GEN';
        const p2 = category ? category.substring(0, 3).toUpperCase() : 'GEN';
        const p3 = variant ? variant.substring(0, 3).toUpperCase() : '000';
        const prefix = `${p1}-${p2}-${p3}`;
        const count = materials.filter(m => m.smartCode && m.smartCode.startsWith(prefix)).length;
        const seq = (count + 1).toString().padStart(3, '0');
        return `${prefix}-${seq}`;
    };

    const handleSaveMaterial = async (e: React.FormEvent) => {
        e.preventDefault();
        const method = editingMaterial ? 'PUT' : 'POST';
        const body = editingMaterial ? { ...materialFormData, id: editingMaterial.id } : materialFormData;

        try {
            const res = await fetch('/api/admin/materials', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                toast.success(editingMaterial ? 'Malzeme güncellendi' : 'Malzeme eklendi');
                setIsMaterialModalOpen(false);
                setEditingMaterial(null);
                setMaterialFormData({
                    name: '',
                    unit: 'kg',
                    stock: 0,
                    minStock: 10,
                    cost: 0,

                    type: '',
                    category: '',
                    variant: '',
                    smartCode: ''
                });
                loadData();
            }
        } catch (e) {
            toast.error('İşlem başarısız');
        }
    };

    const handleDeleteMaterial = async (id: string) => {
        if (!confirm('Bu malzemeyi silmek istediğinize emin misiniz?')) return;
        try {
            const res = await fetch(`/api/admin/materials?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Malzeme silindi');
                loadData();
            }
        } catch (e) {
            toast.error('Silme işlemi başarısız');
        }
    };

    const handleDeleteProduct = async (id: string) => {
        if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
        try {
            const res = await fetch('/api/products', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });

            if (res.ok) {
                toast.success('Ürün silindi');
                loadData();
            } else {
                toast.error('Silinemedi');
            }
        } catch (e) {
            toast.error('Silme işlemi başarısız');
        }
    };

    const handleSaveProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        const method = editingProduct ? 'PUT' : 'POST';
        const body = {
            ...editingProduct,
            bom: tempBOM,
            price: parseFloat(editingProduct.price),
            stock: parseInt(editingProduct.stock),
            id: editingProduct ? editingProduct.id : undefined
        };

        try {
            const res = await fetch('/api/products', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                toast.success(editingProduct ? 'Ürün güncellendi' : 'Ürün eklendi');
                setIsProductModalOpen(false);
                setEditingProduct(null);
                setTempBOM([]);
                loadData();
            } else {
                toast.error('Kaydetme başarısız');
            }
        } catch (e) {
            toast.error('Hata oluştu');
        }
    };

    if (loading) return <div className="p-20 text-center font-black animate-pulse text-slate-400 uppercase tracking-widest">ERP SİSTEMİ YÜKLENİYOR...</div>;

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                        <Calculator className="w-10 h-10 text-amber-500" />
                        Üretim & Malzeme Yönetimi (ERP)
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Hammaddeler, Reçeteler (BOM) ve Stok Planlama.</p>
                </div>

                <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 no-scrollbar">
                    <button
                        onClick={() => setActiveTab('materials')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${activeTab === 'materials' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        HAMMADDE & YARI MAMÜL
                    </button>
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${activeTab === 'products' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        SATILACAK ÜRÜNLER (WEB)
                    </button>
                    <button
                        onClick={() => setActiveTab('operations')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${activeTab === 'operations' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        PAKETLEME & ÜRETİM
                    </button>
                    <button
                        onClick={() => setActiveTab('financials')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${activeTab === 'financials' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        MALİYET & KÂRLILIK
                    </button>
                    <button
                        onClick={() => setActiveTab('definitions')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${activeTab === 'definitions' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        TANIMLAMALAR
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl">
                    <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center mb-4">
                        <Package className="w-6 h-6 text-amber-600" />
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Toplam Malzeme</p>
                    <p className="text-3xl font-black text-slate-900">{materials.length} Çeşit</p>
                </div>

                <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100 shadow-xl">
                    <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mb-4">
                        <TrendingDown className="w-6 h-6 text-red-600" />
                    </div>
                    <p className="text-[10px] font-black text-red-400 uppercase tracking-widest">Kritik Stok Uyarıları</p>
                    <p className="text-3xl font-black text-red-900">{materials.filter(m => m.stock <= m.minStock).length} Malzeme</p>
                </div>

                <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden text-white">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <BarChart3 className="w-20 h-20" />
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4">
                        <Layers className="w-6 h-6 text-amber-500" />
                    </div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aktif Reçeteler</p>
                    <p className="text-3xl font-black text-white">{products.filter(p => p.bom && p.bom.length > 0).length} Tanımlı</p>
                </div>
            </div>

            {activeTab === 'materials' ? (
                <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
                    <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                        <h3 className="text-xl font-black text-slate-800 italic">Malzeme Envanteri</h3>
                        <button
                            onClick={() => {
                                setEditingMaterial(null);
                                setMaterialFormData({
                                    name: '',
                                    unit: 'kg',
                                    stock: 0,
                                    minStock: 10,
                                    cost: 0,

                                    type: '',
                                    category: '',
                                    variant: '',
                                    smartCode: ''
                                });
                                setIsMaterialModalOpen(true);
                            }}
                            className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs hover:bg-black transition-all flex items-center gap-2 shadow-xl shadow-slate-900/20"
                        >
                            <Plus className="w-4 h-4" /> YENİ HAMMADDE/YARI MAMÜL KARTI
                        </button>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-[10px] text-amber-800 font-bold mb-4 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        <span>Bu alandaki malzemeler web sitesinde GÖRÜNMEZ. Sadece üretim/paketleme reçetelerinde hammadde olarak kullanılır.</span>
                    </div>

                    <div className="overflow-x-auto italic">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100/50 text-slate-400 text-[10px] uppercase font-black tracking-[0.2em]">
                                <tr>
                                    <th className="px-10 py-6">Kod / Malzeme Adı</th>
                                    <th className="px-10 py-6">Mevcut Stok</th>
                                    <th className="px-10 py-6">Birim Maliyet</th>
                                    <th className="px-10 py-6">Durum</th>
                                    <th className="px-10 py-6 text-right">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {materials.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-10 py-6">
                                            <div className="font-black text-slate-800 text-sm uppercase">
                                                {m.smartCode && <span className="text-amber-600 mr-2 font-mono bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">{m.smartCode}</span>}
                                                {m.name}
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-bold tracking-widest uppercase flex gap-2">
                                                <span>BİRİM: {m.unit}</span>
                                                {m.variant && <span className="text-indigo-500">VARYANT: {m.variant}</span>}
                                            </div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <div className={`font-black text-lg ${m.stock <= m.minStock ? 'text-red-600' : 'text-slate-900'}`}>
                                                {m.stock} {m.unit}
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-bold">MİN: {m.minStock}</div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <div className="font-black text-slate-700">{m.cost} ₺</div>
                                            <div className="text-[10px] text-slate-300 font-bold">SON GÜNC: {new Date().toLocaleDateString('tr-TR')}</div>
                                        </td>
                                        <td className="px-10 py-6">
                                            {m.stock <= m.minStock ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black bg-red-50 text-red-600 border border-red-100 animate-pulse">
                                                    <AlertCircle className="w-3 h-3" /> KRİTİK SEVİYE
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                    STOK YETERLİ
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-10 py-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingMaterial(m);
                                                        setMaterialFormData({
                                                            name: m.name,
                                                            unit: m.unit,
                                                            stock: m.stock,
                                                            minStock: m.minStock,
                                                            cost: m.cost,
                                                            type: m.type || '',
                                                            category: m.category || '',
                                                            variant: m.variant || '',
                                                            smartCode: m.smartCode || ''
                                                        });
                                                        setIsMaterialModalOpen(true);
                                                    }}
                                                    className="p-3 bg-slate-50 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-xl transition-all"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteMaterial(m.id)}
                                                    className="p-3 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : activeTab === 'products' ? (
                <div className="space-y-8">
                    <div className="flex justify-end">
                        <button
                            onClick={() => {
                                setEditingProduct({
                                    name: '',
                                    price: 0,
                                    stock: 0,
                                    category: 'Kavrulmuş', // Default category
                                    weight: '1 kg',      // Default weight
                                    description: '',
                                    image: ''
                                });
                                setTempBOM([]);
                                setIsProductModalOpen(true);
                            }}
                            className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs hover:bg-black transition-all flex items-center gap-2 shadow-xl shadow-slate-900/20"
                        >
                            <Plus className="w-4 h-4" /> YENİ SATILACAK ÜRÜN EKLE
                        </button>
                    </div>

                    <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-[10px] text-indigo-800 font-bold mb-4 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        <span>Bu alandaki ürünler web sitesinde MÜŞTERİLERE SATILIR. Reçete tanımlayarak stoktan hangi hammaddelerin düşeceğini belirtebilirsiniz.</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((p) => (
                            <div key={p.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden flex flex-col hover:border-amber-500/50 transition-all group">
                                <div className="h-48 overflow-hidden relative">
                                    <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                                    <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/10">
                                        {p.category}
                                    </div>
                                    <div className="absolute bottom-4 left-4 bg-green-500/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                                        {p.price} ₺
                                    </div>
                                </div>
                                <div className="p-8 flex-1 space-y-6">
                                    <div>
                                        <h4 className="font-black text-slate-900 text-lg uppercase leading-tight">{p.name}</h4>
                                        <div className="flex justify-between items-center mt-2">
                                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                                                STOK: {p.stock}
                                            </p>
                                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                                                REÇETE: {p.bom?.length || 0} Kalem
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 italic">
                                        {p.bom && p.bom.length > 0 ? p.bom.slice(0, 3).map((item: any, idx: number) => {
                                            const material = materials.find(m => m.id === item.materialId);
                                            return (
                                                <div key={idx} className="flex justify-between items-center text-xs">
                                                    <span className="font-bold text-slate-500">{material?.name || 'Bilinmeyen'}</span>
                                                    <span className="font-black text-slate-900">{item.quantity} {material?.unit || ''}</span>
                                                </div>
                                            );
                                        }) : (
                                            <div className="text-xs text-slate-400 font-medium py-2">Reçete henüz tanımlanmamış.</div>
                                        )}
                                        {p.bom && p.bom.length > 3 && (
                                            <div className="text-[9px] text-center text-slate-400 font-black uppercase">+ {p.bom.length - 3} Diğer bileşen</div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            className="w-full py-4 bg-white border border-slate-200 rounded-2xl font-black text-[10px] hover:bg-slate-900 hover:text-white transition-all shadow-sm uppercase tracking-tighter"
                                            onClick={() => {
                                                setEditingProduct(p);
                                                setTempBOM(p.bom || []);
                                                setIsProductModalOpen(true);
                                            }}
                                        >
                                            DÜZENLE & REÇETE
                                        </button>

                                        <button
                                            className="w-full py-4 bg-amber-50 text-amber-600 rounded-2xl font-black text-[10px] hover:bg-amber-500 hover:text-white transition-all shadow-sm uppercase tracking-tighter"
                                            onClick={() => {
                                                setSelectedProductForPkg(p);
                                                setActiveTab('operations');
                                            }}
                                        >
                                            PAKETLE/ÜRET
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => handleDeleteProduct(p.id)}
                                        className="w-full py-2 text-red-300 hover:text-red-500 text-[9px] font-black uppercase tracking-widest transition-colors"
                                    >
                                        ÜRÜNÜ SİL
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : activeTab === 'operations' ? (
                <div className="max-w-4xl mx-auto space-y-12">
                    <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-12 opacity-5">
                            <Zap className="w-64 h-64" />
                        </div>
                        <div className="relative z-10 space-y-10">
                            <div>
                                <h3 className="text-3xl font-black tracking-tighter italic">Paketleme İşlemi (Üretim-Mİ)</h3>
                                <p className="text-slate-400 font-medium mt-2">Hammaddeleri bitmiş ürüne dönüştürme ve stok artırma merkezi.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest ml-2">Paketlenecek Ürün Seçin</label>
                                    <select
                                        className="w-full bg-white/10 border border-white/10 p-5 rounded-[1.5rem] outline-none focus:border-amber-500 transition-all font-black text-white appearance-none"
                                        value={selectedProductForPkg?.id || ''}
                                        onChange={(e) => {
                                            const prod = products.find(p => p.id === e.target.value);
                                            setSelectedProductForPkg(prod);
                                        }}
                                    >
                                        <option value="" className="text-slate-900">Ürün Seçin...</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id} className="text-slate-900">{p.name} ({p.weight})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest ml-2">Paket Adedi</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="w-full bg-white/10 border border-white/10 p-5 rounded-[1.5rem] outline-none focus:border-amber-500 transition-all font-black text-white"
                                        value={pkgQuantity}
                                        onChange={(e) => setPkgQuantity(parseInt(e.target.value) || 1)}
                                    />
                                </div>
                            </div>

                            {selectedProductForPkg && (
                                <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 space-y-6">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Gereken Hammadde Analizi</h4>
                                    <div className="divide-y divide-white/5">
                                        {(selectedProductForPkg.bom || []).map((item: any, idx: number) => {
                                            const material = materials.find(m => m.id === item.materialId);
                                            const totalNeeded = item.quantity * pkgQuantity;
                                            const hasEnough = material ? material.stock >= totalNeeded : false;

                                            return (
                                                <div key={idx} className="py-4 flex justify-between items-center group">
                                                    <div>
                                                        <div className="font-black text-sm group-hover:text-amber-500 transition-colors uppercase">{material?.name || 'Belirlenmedi'}</div>
                                                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                                                            {item.quantity} {material?.unit} x {pkgQuantity} adet
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`font-black ${hasEnough ? 'text-emerald-400' : 'text-red-400'}`}>
                                                            {totalNeeded} {material?.unit}
                                                        </div>
                                                        <div className="text-[8px] text-slate-600 font-bold uppercase">Mevcut: {material?.stock || 0}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <button
                                        disabled={isPkgExecuting}
                                        onClick={async () => {
                                            setIsPkgExecuting(true);
                                            try {
                                                const res = await fetch('/api/admin/operations/package', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ productId: selectedProductForPkg.id, quantity: pkgQuantity })
                                                });
                                                const data = await res.json();
                                                if (res.ok) {
                                                    toast.success(data.message);
                                                    loadData();
                                                } else {
                                                    toast.error(data.error);
                                                }
                                            } catch (e) {
                                                toast.error('İşlem sırasında bir hata oluştu');
                                            } finally {
                                                setIsPkgExecuting(false);
                                            }
                                        }}
                                        className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-6 rounded-[1.5rem] font-black text-sm transition-all shadow-2xl shadow-amber-500/20 uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-50"
                                    >
                                        {isPkgExecuting ? 'İŞLENİYOR...' : (
                                            <>
                                                <Zap className="w-5 h-5 fill-current" /> PAKETLEMEYİ TAMAMLA VE STOKLARA EKLE
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl space-y-6">
                        <div className="flex items-center gap-3">
                            <Info className="w-6 h-6 text-indigo-500" />
                            <h4 className="text-xl font-black text-slate-800 tracking-tighter">ERP Mantığı: Neden Paketleme?</h4>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed font-medium">
                            Fındık işi bir <strong className="text-slate-900">Al-Paketle-Sat</strong> modelidir.
                            Bahçeden veya tarladan gelen "Çuvallı Ürün" (Hammadde) ile piyasada satılan "1kg Kavanoz" (Mamul)
                            aynı şey değildir. Bu operasyon ekranı, elinizdeki dökme hammaddeleri ve paketleme bileşenlerini
                            kullanarak satışa hazır ürünler üretmenizi sağlar.
                        </p>
                    </div>
                </div>
            ) : activeTab === 'definitions' ? (
                <div className="bg-white rounded-[3rem] border border-slate-200 shadow-xl p-10 space-y-10 animate-in fade-in duration-300">
                    <div className="flex items-center gap-3 mb-8">
                        <SettingsIcon className="w-8 h-8 text-indigo-600" />
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight">Malzeme & Tip Yapılandırması (Global)</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Material Types */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Malzeme Tipleri</h4>
                                <button
                                    onClick={async () => {
                                        const val = prompt('Yeni Tip Adı (Örn: Hammadde):');
                                        if (val) {
                                            const newSettings = { ...settings, materialTypes: [...(settings?.materialTypes || []), val] };
                                            setSettings(newSettings);
                                            await fetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(newSettings) });
                                            toast.success('Tip eklendi');
                                        }
                                    }}
                                    className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all font-bold text-xs uppercase"
                                >
                                    + Yeni Tip Ekle
                                </button>
                            </div>
                            <div className="space-y-2">
                                {settings?.materialTypes?.map((t: string, i: number) => (
                                    <div key={t} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group border border-slate-100 hover:border-red-200 transition-all">
                                        <span className="font-bold text-slate-700">{t}</span>
                                        <button
                                            onClick={async () => {
                                                if (!confirm(`${t} tipini silmek istediğinize emin misiniz?`)) return;

                                                const newSettings = { ...settings, materialTypes: settings.materialTypes.filter((_: any, idx: number) => idx !== i) };
                                                setSettings(newSettings);

                                                const res = await fetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(newSettings) });
                                                if (res.ok) {
                                                    toast.success('Tip silindi');
                                                } else {
                                                    toast.error('Silinemedi');
                                                    loadData(); // Revert on error
                                                }
                                            }}
                                            className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {(!settings?.materialTypes || settings.materialTypes.length === 0) && (
                                    <div className="text-center py-4 text-xs text-slate-400 italic">Henüz tip tanımlanmamış.</div>
                                )}
                            </div>
                        </div>

                        {/* Material Kinds */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Malzeme Kategorileri</h4>
                                <button
                                    onClick={async () => {
                                        const val = prompt('Yeni Kategori Adı (Örn: Fındık):');
                                        if (val) {
                                            const newSettings = { ...settings, materialKinds: [...(settings?.materialKinds || []), val] };
                                            setSettings(newSettings);
                                            await fetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(newSettings) });
                                            toast.success('Kategori eklendi');
                                        }
                                    }}
                                    className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all font-bold text-xs uppercase"
                                >
                                    + Yeni Kategori Ekle
                                </button>
                            </div>
                            <div className="space-y-2">
                                {settings?.materialKinds?.map((k: string, i: number) => (
                                    <div key={k} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group border border-slate-100 hover:border-red-200 transition-all">
                                        <span className="font-bold text-slate-700">{k}</span>
                                        <button
                                            onClick={async () => {
                                                if (!confirm(`${k} kategorisini silmek istediğinize emin misiniz?`)) return;

                                                const newSettings = { ...settings, materialKinds: settings.materialKinds.filter((_: any, idx: number) => idx !== i) };
                                                setSettings(newSettings);

                                                const res = await fetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(newSettings) });
                                                if (res.ok) {
                                                    toast.success('Kategori silindi');
                                                } else {
                                                    toast.error('Silinemedi');
                                                    loadData();
                                                }
                                            }}
                                            className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Units (Birimler) */}
                            <div className="space-y-6 md:col-span-2 lg:col-span-1">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Birim Tanımları</h4>
                                    <button
                                        onClick={async () => {
                                            const val = prompt('Yeni Birim (Örn: Paket):');
                                            if (val) {
                                                const newSettings = { ...settings, units: [...(settings?.units || []), val] };
                                                setSettings(newSettings);
                                                await fetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(newSettings) });
                                                toast.success('Birim eklendi');
                                            }
                                        }}
                                        className="p-3 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-600 hover:text-white transition-all font-bold text-xs uppercase"
                                    >
                                        + Yeni Birim
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {settings?.units?.map((u: string, i: number) => (
                                        <div key={u} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group border border-slate-100 hover:border-red-200 transition-all">
                                            <span className="font-bold text-slate-700">{u}</span>
                                            <button
                                                onClick={async () => {
                                                    if (!confirm(`${u} birimini silmek istediğinize emin misiniz?`)) return;

                                                    const newSettings = { ...settings, units: settings.units.filter((_: any, idx: number) => idx !== i) };
                                                    setSettings(newSettings);

                                                    const res = await fetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(newSettings) });
                                                    if (res.ok) {
                                                        toast.success('Birim silindi');
                                                    } else {
                                                        toast.error('Silinemedi');
                                                        loadData();
                                                    }
                                                }}
                                                className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {(!settings?.units || settings.units.length === 0) && (
                                        <div className="text-center py-4 text-xs text-slate-400 italic">Henüz birim tanımlanmamış.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
                    <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                        <h3 className="text-xl font-black text-slate-800 italic flex items-center gap-3">
                            <Coins className="w-6 h-6 text-emerald-500" />
                            Maliyet ve Kârlılık Analizi
                        </h3>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            {products.length} Ürün Analiz Edildi
                        </div>
                    </div>

                    <div className="overflow-x-auto italic">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100/50 text-slate-400 text-[10px] uppercase font-black tracking-[0.2em]">
                                <tr>
                                    <th className="px-10 py-6">Ürün</th>
                                    <th className="px-10 py-6">Satış Fiyatı</th>
                                    <th className="px-10 py-6">Maliyet (BOM)</th>
                                    <th className="px-10 py-6">Net Kâr</th>
                                    <th className="px-10 py-6">Kâr Marjı (%)</th>
                                    <th className="px-10 py-6 text-right">Durum</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {products.map((p) => {
                                    // Detaylı Maliyet Hesabı
                                    let rawMaterialCost = 0;
                                    let packagingCost = 0;
                                    let otherCost = 0;

                                    if (p.bom) {
                                        p.bom.forEach((item: any) => {
                                            const m = materials.find(mat => mat.id === item.materialId);
                                            if (m) {
                                                const lineCost = item.quantity * m.cost;
                                                // Basit bir mantıkla tiplerine göre ayırabiliriz, şimdilik isimlendirmeden tahmin edelim
                                                // Gerçek hayatta m.type kullanılması daha doğru olur.
                                                if (m.type === 'Ambalaj' || m.type === 'Sarf Malzeme') {
                                                    packagingCost += lineCost;
                                                } else {
                                                    rawMaterialCost += lineCost;
                                                }
                                            }
                                        });
                                    }

                                    const totalCost = rawMaterialCost + packagingCost + otherCost;
                                    const profit = (p.price || 0) - totalCost;
                                    const margin = p.price ? (profit / p.price) * 100 : 0;
                                    const isProfitable = profit > 0;
                                    const isHighMargin = margin > 30;

                                    return (
                                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-10 py-6">
                                                <div className="font-black text-slate-800 text-sm">{p.name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">KATEGORİ: {p.category}</div>
                                                {p.bom && p.bom.length === 0 && (
                                                    <span className="text-[9px] text-red-400 font-bold italic mt-1 block">Reçete tanımlanmamış!</span>
                                                )}
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="font-black text-slate-900 text-lg">{p.price} ₺</div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="font-black text-slate-600 text-base">{totalCost.toFixed(2)} ₺</div>
                                                <div className="flex flex-col gap-1 mt-1">
                                                    <div className="flex justify-between text-[9px] text-slate-400 font-bold uppercase w-32 border-b border-slate-100 pb-0.5">
                                                        <span>Hammadde:</span>
                                                        <span>{rawMaterialCost.toFixed(2)} ₺</span>
                                                    </div>
                                                    <div className="flex justify-between text-[9px] text-slate-400 font-bold uppercase w-32">
                                                        <span>Ambalaj:</span>
                                                        <span>{packagingCost.toFixed(2)} ₺</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className={`font-black text-lg ${isProfitable ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {profit.toFixed(2)} ₺
                                                </div>
                                                <div className="text-[9px] text-slate-400 font-bold mt-1 uppercase">NET KÂR/ADET</div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="font-black text-slate-800 flex items-center gap-2">
                                                    %{margin.toFixed(1)}
                                                    {isHighMargin && <Zap className="w-3 h-3 text-amber-500 fill-current" />}
                                                </div>
                                                <div className="w-24 h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${margin > 30 ? 'bg-emerald-500' : margin > 15 ? 'bg-blue-500' : 'bg-red-500'}`}
                                                        style={{ width: `${Math.min(margin, 100)}%` }}
                                                    ></div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                {margin < 15 ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black bg-red-50 text-red-600 border border-red-100">
                                                        DÜŞÜK KÂR
                                                    </span>
                                                ) : margin > 40 ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                        YÜKSEK KÂR
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black bg-blue-50 text-blue-600 border border-blue-100">
                                                        NORMAL
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Material Modal */}
            {isMaterialModalOpen && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
                                    {editingMaterial ? 'Malzeme Kartını Düzenle' : 'Yeni Malzeme Kartı Tanımla'}
                                </h3>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1 italic">
                                    {editingMaterial ? 'Kart ID: ' + editingMaterial.id : 'Sisteme yeni bir hammadde/malzeme tanımlayın'}
                                </p>
                            </div>
                            <button onClick={() => setIsMaterialModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveMaterial} className="p-10 space-y-6">

                            {/* Smart Code Generator Section */}
                            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4 relative overflow-hidden">
                                <div className="absolute top-0 right-0 bg-amber-500 text-white text-[9px] font-black px-3 py-1 rounded-bl-xl">akıllı kod sistemi v2</div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Tip</label>
                                        <select
                                            className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-amber-500"
                                            value={materialFormData.type}
                                            onChange={(e) => {
                                                const type = e.target.value;
                                                const newCode = generateSmartCode(type, materialFormData.category, materialFormData.variant);
                                                setMaterialFormData({ ...materialFormData, type, smartCode: newCode });
                                            }}
                                        >
                                            <option value="">Seçiniz ({settings?.materialTypes?.length || 0})</option>
                                            {settings?.materialTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Kategori</label>
                                        <select
                                            className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-amber-500"
                                            value={materialFormData.category}
                                            onChange={(e) => {
                                                const category = e.target.value;
                                                const newCode = generateSmartCode(materialFormData.type, category, materialFormData.variant);
                                                setMaterialFormData({ ...materialFormData, category, smartCode: newCode });
                                            }}
                                        >
                                            <option value="">Seçiniz ({settings?.materialKinds?.length || 0})</option>
                                            {settings?.materialKinds?.map((k: string) => <option key={k} value={k}>{k}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Varyant</label>
                                        <select
                                            className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-amber-500"
                                            value={materialFormData.variant}
                                            onChange={(e) => {
                                                const variant = e.target.value;
                                                const newCode = generateSmartCode(materialFormData.type, materialFormData.category, variant);
                                                setMaterialFormData({ ...materialFormData, variant, smartCode: newCode });
                                            }}
                                        >
                                            <option value="">Seçiniz ({settings?.variants?.length || 0})</option>
                                            {settings?.variants?.map((v: string) => <option key={v} value={v}>{v}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <label className="text-[9px] font-black text-amber-600 uppercase tracking-widest ml-1 mb-1 block">Oluşturulan Akıllı Kod (Düzenlenebilir)</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="w-full bg-white border-2 border-slate-200 text-slate-900 p-4 rounded-xl font-black text-lg tracking-widest text-center shadow-sm focus:border-amber-500 outline-none transition-all uppercase"
                                            value={materialFormData.smartCode || ''}
                                            onChange={(e) => setMaterialFormData({ ...materialFormData, smartCode: e.target.value.toUpperCase() })}
                                            placeholder="GEN-GEN-XXX-000"
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-300">
                                            {materialFormData.smartCode?.length || 0} / 20
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Malzeme İsmi</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Örn: 1kg Standart Poşet"
                                    className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-black text-slate-700"
                                    value={materialFormData.name}
                                    onChange={(e) => setMaterialFormData({ ...materialFormData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Stok Birimi</label>
                                    <select
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-black text-slate-700"
                                        value={materialFormData.unit}
                                        onChange={(e) => setMaterialFormData({ ...materialFormData, unit: e.target.value })}
                                    >
                                        <option value="kg">Birim Seçiniz ({settings?.units?.length || 0})</option>
                                        {settings?.units?.map((u: string) => <option key={u} value={u}>{u}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Mevcut Stok</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.01"
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-black text-slate-700"
                                        value={materialFormData.stock}
                                        onChange={(e) => setMaterialFormData({ ...materialFormData, stock: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Kritik Stok Sınırı</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-black text-slate-700"
                                        value={materialFormData.minStock}
                                        onChange={(e) => setMaterialFormData({ ...materialFormData, minStock: parseFloat(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 italic">Birim Maliyet (₺)</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.01"
                                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-black text-slate-700"
                                        value={materialFormData.cost}
                                        onChange={(e) => setMaterialFormData({ ...materialFormData, cost: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="pt-6 flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setIsMaterialModalOpen(false)}
                                    className="flex-1 py-5 rounded-[1.5rem] font-black text-xs text-slate-400 hover:bg-slate-50 transition-all uppercase tracking-widest italic"
                                >
                                    Vazgeç
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-xs hover:bg-black transition-all shadow-2xl shadow-slate-900/40 uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" /> {editingMaterial ? 'DEĞİŞİKLİKLERİ KAYDET' : 'KARTI OLUŞTUR VE STOK GİR'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Product Modal */}
            {isProductModalOpen && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 custom-scrollbar relative">
                        <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/80 sticky top-0 backdrop-blur-md z-50">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
                                    {editingProduct && editingProduct.id ? 'Ürün ve Reçete Düzenle' : 'Yeni Ürün Tanımla'}
                                </h3>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1 italic">
                                    {editingProduct && editingProduct.id ? `Ürün ID: ${editingProduct.id}` : 'Satılacak yeni ürün ve BOM reçetesi'}
                                </p>
                            </div>
                            <button
                                onClick={() => setIsProductModalOpen(false)}
                                className="p-3 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveProduct} className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Left Column: Product Info */}
                                <div className="space-y-6">
                                    <h4 className="text-sm font-black text-amber-500 uppercase tracking-widest border-b border-amber-100 pb-2">Ürün Bilgileri</h4>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ürün Adı</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl outline-none focus:border-amber-500 font-bold text-slate-800"
                                            value={editingProduct?.name || ''}
                                            onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fiyat (₺)</label>
                                            <input
                                                required
                                                type="number"
                                                step="0.01"
                                                className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl outline-none focus:border-amber-500 font-bold text-slate-800"
                                                value={editingProduct?.price || 0}
                                                onChange={e => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stok</label>
                                            <input
                                                required
                                                type="number"
                                                className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl outline-none focus:border-amber-500 font-bold text-slate-800"
                                                value={editingProduct?.stock || 0}
                                                onChange={e => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kategori</label>
                                        <input
                                            type="text"
                                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl outline-none focus:border-amber-500 font-bold text-slate-800"
                                            value={editingProduct?.category || ''}
                                            onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Gramaj / Açıklama</label>
                                        <input
                                            type="text"
                                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl outline-none focus:border-amber-500 font-bold text-slate-800"
                                            value={editingProduct?.weight || ''}
                                            onChange={e => setEditingProduct({ ...editingProduct, weight: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Right Column: BOM (Recipe) */}
                                <div className="space-y-6 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                                        <h4 className="text-sm font-black text-indigo-500 uppercase tracking-widest">Reçete (BOM)</h4>
                                        <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-1 rounded-lg font-bold">Total: {tempBOM.length} Kalem</span>
                                    </div>

                                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                        {tempBOM.length === 0 && (
                                            <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-300 text-center text-slate-400 text-xs italic">
                                                Bu ürün için henüz reçete eklenmemiş. Aşağıdan hammadde seçerek ekleyin.
                                            </div>
                                        )}
                                        {tempBOM.map((item, idx) => {
                                            const mat = materials.find(m => m.id === item.materialId);
                                            return (
                                                <div key={idx} className="flex items-center gap-4 bg-white p-3 rounded-2xl shadow-sm border border-slate-100 group hover:border-indigo-100 transition-all">
                                                    {/* Index Circle */}
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-500 text-xs shrink-0">
                                                        {idx + 1}
                                                    </div>

                                                    {/* Content */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-black text-slate-800 text-sm uppercase truncate">
                                                            {mat?.name || <span className="text-red-400">Silinmiş ({item.materialId})</span>}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 font-bold mt-0.5 flex items-center gap-2">
                                                            <span>{item.quantity} {mat?.unit || 'Birim'}</span>
                                                            {mat?.smartCode && (
                                                                <span className="bg-slate-50 px-1.5 py-0.5 rounded text-[9px] text-slate-400 font-mono">
                                                                    {mat.smartCode}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Action */}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newBOM = [...tempBOM];
                                                            newBOM.splice(idx, 1);
                                                            setTempBOM(newBOM);
                                                        }}
                                                        className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-xl opacity-80 hover:opacity-100 transition-all shrink-0"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="pt-4 border-t border-slate-200 space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hammadde Ekle</label>
                                                <select
                                                    className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl outline-none focus:border-amber-500 text-xs font-bold text-slate-700"
                                                    value={newBOMItem.materialId}
                                                    onChange={e => setNewBOMItem({ ...newBOMItem, materialId: e.target.value })}
                                                >
                                                    <option value="">Seçiniz...</option>
                                                    {materials.filter(m => !tempBOM.some(b => b.materialId === m.id)).map(m => (
                                                        <option key={m.id} value={m.id}>
                                                            {m.smartCode ? `${m.smartCode} - ` : ''}{m.name} ({m.unit})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Miktar</label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="number"
                                                        step="0.001"
                                                        className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl outline-none focus:border-amber-500 text-xs font-bold text-slate-700"
                                                        value={newBOMItem.quantity}
                                                        onChange={e => setNewBOMItem({ ...newBOMItem, quantity: parseFloat(e.target.value) })}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                if (newBOMItem.materialId && newBOMItem.quantity > 0) {
                                                                    setTempBOM([...tempBOM, { ...newBOMItem, quantity: Number(newBOMItem.quantity) }]);
                                                                    setNewBOMItem({ materialId: '', quantity: 0 });
                                                                }
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (newBOMItem.materialId && newBOMItem.quantity > 0) {
                                                                setTempBOM([...tempBOM, { ...newBOMItem, quantity: Number(newBOMItem.quantity) }]);
                                                                setNewBOMItem({ materialId: '', quantity: 0 });
                                                            }
                                                        }}
                                                        disabled={!newBOMItem.materialId || newBOMItem.quantity <= 0}
                                                        className="bg-indigo-500 text-white p-3 rounded-xl hover:bg-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 flex gap-4 border-t border-slate-50">
                                <button
                                    type="button"
                                    onClick={() => setIsProductModalOpen(false)}
                                    className="flex-1 py-5 rounded-[1.5rem] font-black text-xs text-slate-400 hover:bg-slate-50 transition-all uppercase tracking-widest italic"
                                >
                                    Vazgeç
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-xs hover:bg-black transition-all shadow-2xl shadow-slate-900/40 uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" /> {editingProduct ? 'GÜNCELLE' : 'KAYDET'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
