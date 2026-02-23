
'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit3, Trash2, Image as ImageIcon, Package, Layers, X,
    Settings as SettingsIcon, Database, Link as LinkIcon, Trash,
    ChevronDown, ChevronUp, FileText, ClipboardList, Zap, Info, Tag,
    ShoppingBag, AlertCircle, Factory, ArrowRight, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Product, BOMItem, Category, Settings, Material } from '@/lib/types';

export default function UnifiedInventoryPage() {
    const [activeTab, setActiveTab] = useState<'products' | 'materials' | 'production'>('products');
    const [products, setProducts] = useState<Product[]>([]);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('ALL');
    const [settings, setSettings] = useState<Settings | null>(null);

    // --- Product Modal State ---
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const [productModalTab, setProductModalTab] = useState<'general' | 'bom' | 'pricing'>('general');
    const [tempBOM, setTempBOM] = useState<any[]>([]);
    const [newBOMItem, setNewBOMItem] = useState<{ materialId: string, quantity: number }>({ materialId: '', quantity: 0 });
    const [targetMargin, setTargetMargin] = useState(40);

    // --- Material Modal State ---
    const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
    const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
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

    // --- Production State ---
    const [selectedProductForPkg, setSelectedProductForPkg] = useState<Product | null>(null);
    const [pkgQuantity, setPkgQuantity] = useState(1);
    const [isPkgExecuting, setIsPkgExecuting] = useState(false);

    // --- Data Loading ---
    const loadData = async () => {
        setLoading(true);
        try {
            const [prodRes, matRes, settingsRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/admin/materials'),
                fetch('/api/admin/settings')
            ]);

            const prodData = await prodRes.json();
            setProducts(prodData.products || []);

            if (matRes.ok) {
                const matData = await matRes.json();
                setMaterials(matData.materials || []);
            }

            if (settingsRes.ok) {
                const sData = await settingsRes.json();
                setSettings(sData);
            }
        } catch (e: any) {
            toast.error('Veriler yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    // --- Product Handlers ---
    const handleOpenProductModal = (product?: Product) => {
        setProductModalTab('general');
        if (product) {
            setEditingProduct({ ...product });
            setTempBOM(product.bom || []);
        } else {
            setEditingProduct({ category: 'syrli', weight: '1 kg', bom: [], materialType: 'Gıda', materialKind: 'Standart' });
            setTempBOM([]);
        }
        setIsProductModalOpen(true);
    };

    const handleSaveProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        const finalProduct = { ...editingProduct, bom: tempBOM };

        try {
            const method = finalProduct.id ? 'PUT' : 'POST';
            const res = await fetch('/api/products', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalProduct)
            });

            if (res.ok) {
                toast.success(finalProduct.id ? 'Ürün Güncellendi' : 'Yeni Ürün Eklendi');
                setIsProductModalOpen(false);
                loadData();
            } else {
                toast.error('İşlem başarısız');
            }
        } catch (e) {
            toast.error('Hata oluştu');
        }
    };

    const handleDeleteProduct = async (id: string) => {
        if (!confirm('Silmek istediğinize emin misiniz?')) return;
        try {
            const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Ürün silindi');
                loadData();
            }
        } catch {
            toast.error('Hata oluştu');
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setEditingProduct({ ...editingProduct, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    // --- BOM Handlers ---
    const addBOMItem = () => {
        if (!newBOMItem.materialId || newBOMItem.quantity <= 0) {
            toast.error('Malzeme ve miktar seçin');
            return;
        }
        const material = materials.find(m => m.id === newBOMItem.materialId);
        setTempBOM([...tempBOM, {
            materialId: newBOMItem.materialId,
            quantity: newBOMItem.quantity,
            component: material?.name,
            unit: material?.unit
        }]);
        setNewBOMItem({ materialId: '', quantity: 0 });
    };

    const removeBOMItem = (idx: number) => {
        setTempBOM(tempBOM.filter((_, i) => i !== idx));
    };

    // --- Material Handlers ---
    const handleOpenMaterialModal = (material?: Material) => {
        if (material) {
            setEditingMaterial(material);
            setMaterialFormData({
                name: material.name,
                unit: material.unit,
                stock: material.stock,
                minStock: material.minStock,
                cost: material.cost,
                type: material.type || '',
                category: material.category || '',
                variant: material.variant || '',
                smartCode: material.smartCode || ''
            });
        } else {
            setEditingMaterial(null);
            setMaterialFormData({
                name: '', unit: 'kg', stock: 0, minStock: 10, cost: 0,
                type: '', category: '', variant: '', smartCode: ''
            });
        }
        setIsMaterialModalOpen(true);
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
                toast.success('Malzeme kaydedildi');
                setIsMaterialModalOpen(false);
                loadData();
            } else {
                toast.error('Hata oluştu');
            }
        } catch {
            toast.error('Sunucu hatası');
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
        } catch {
            toast.error('Hata oluştu');
        }
    };

    // --- Production Handlers ---
    const executeProduction = async () => {
        if (!selectedProductForPkg) return;
        setIsPkgExecuting(true);
        try {
            const res = await fetch('/api/admin/operations/package', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId: selectedProductForPkg.id, quantity: pkgQuantity })
            });

            if (res.ok) {
                toast.success('Üretim işlemi tamamlandı ve stoklar güncellendi');
                loadData();
                setPkgQuantity(1);
                setSelectedProductForPkg(null);
            } else {
                toast.error('Stok yetersiz veya bir hata oluştu');
            }
        } catch {
            toast.error('Hata oluştu');
        } finally {
            setIsPkgExecuting(false);
        }
    };

    // --- Filtering ---
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'ALL' || p.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const filteredMaterials = materials.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.type?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-32">
            {/* Header Area */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                        <Factory className="w-10 h-10 text-amber-600" />
                        Envanter ve Üretim Merkezi
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Satış ürünleri, hammadde stokları ve üretim süreçlerinin tek noktadan yönetimi.</p>
                </div>

                <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200">
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all flex items-center gap-2 ${activeTab === 'products' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        <ShoppingBag className="w-4 h-4" />
                        WEB MAĞAZA ÜRÜNLERİ
                    </button>
                    <button
                        onClick={() => setActiveTab('materials')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all flex items-center gap-2 ${activeTab === 'materials' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        <Package className="w-4 h-4" />
                        HAMMADDE & DEPO
                    </button>
                    <button
                        onClick={() => setActiveTab('production')}
                        className={`px-6 py-3 rounded-xl font-black text-xs transition-all flex items-center gap-2 ${activeTab === 'production' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        <Zap className="w-4 h-4" />
                        ÜRETİM & PAKETLEME
                    </button>
                </div>
            </div>

            {/* Quick Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                        <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-[10px] font-black uppercase text-slate-400">Toplam Ürün</div>
                        <div className="text-2xl font-black text-slate-900">{products.length}</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        <Package className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-[10px] font-black uppercase text-slate-400">Hammadde Kalemi</div>
                        <div className="text-2xl font-black text-slate-900">{materials.length}</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                        <Layers className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-[10px] font-black uppercase text-slate-400">Aktif Reçete</div>
                        <div className="text-2xl font-black text-slate-900">{products.filter(p => p.bom && p.bom.length > 0).length}</div>
                    </div>
                </div>
                <div className="bg-red-50 p-5 rounded-[2rem] border border-red-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-[10px] font-black uppercase text-red-400">Kritik Stok</div>
                        <div className="text-2xl font-black text-red-900">
                            {products.filter(p => p.stock < 10).length + materials.filter(m => m.stock < m.minStock).length}
                        </div>
                    </div>
                </div>
            </div>

            {/* TAB CONTENT: PRODUCTS (Using Product Logic) */}
            {activeTab === 'products' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="bg-white/70 backdrop-blur-xl p-6 rounded-[3rem] border border-slate-200 shadow-xl flex flex-col lg:flex-row gap-6">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-amber-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="Ürün adı, açıklama veya kod ara..."
                                className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[2rem] outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => handleOpenProductModal()}
                            className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-slate-900/20 active:scale-95 hover:bg-black whitespace-nowrap"
                        >
                            <Plus className="w-5 h-5" />
                            YENİ ÜRÜN TANIMLA
                        </button>
                    </div>

                    <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 text-slate-400 text-[10px] uppercase font-black tracking-[0.2em] border-b border-slate-100">
                                <tr>
                                    <th className="px-8 py-6">Ürün Detayı</th>
                                    <th className="px-8 py-6">Tip / Kategori</th>
                                    <th className="px-8 py-6">Maliyet (BOM)</th>
                                    <th className="px-8 py-6 text-right">Satış Fiyatı</th>
                                    <th className="px-8 py-6 text-center">Envanter</th>
                                    <th className="px-8 py-6 text-right">İşlem</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredProducts.map((p) => {
                                    const cost = p.bom ? p.bom.reduce((acc, item) => {
                                        const m = materials.find(mat => mat.id === item.materialId);
                                        return acc + (item.quantity * (m?.cost || 0));
                                    }, 0) : 0;
                                    const profit = p.price - cost;
                                    const margin = p.price ? (profit / p.price) * 100 : 0;

                                    return (
                                        <tr key={p.id} className="hover:bg-slate-50/50 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex-shrink-0">
                                                        {p.image ? (
                                                            <img src={p.image} className="w-full h-full object-cover" alt="" />
                                                        ) : (
                                                            <div className="flex items-center justify-center h-full text-slate-300 font-black">{p.name.substring(0, 2)}</div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-black text-slate-900 text-sm mb-1">{p.name}</div>
                                                        <div className="text-[10px] text-slate-400 font-bold uppercase">{p.weight}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-xs font-black text-indigo-600">{p.materialType || 'Genel'}</span>
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase">{p.category}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="font-bold text-slate-600 text-sm">{cost.toFixed(2)} ₺</div>
                                                <div className={`text-[9px] font-black uppercase ${margin > 30 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                    %{margin.toFixed(0)} Kar Marjı
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right font-black text-slate-900 text-lg">
                                                {p.price} ₺
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col items-center gap-1">
                                                    <div className={`text-sm font-black ${p.stock < 10 ? 'text-red-500' : 'text-emerald-600'}`}>
                                                        {p.stock} Adet
                                                    </div>
                                                    {p.stock < 10 && <span className="text-[8px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold uppercase">Kritik</span>}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => handleOpenProductModal(p)} className="p-2.5 bg-slate-100 text-slate-500 hover:bg-slate-900 hover:text-white rounded-xl transition-all">
                                                        <Edit3 className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDeleteProduct(p.id)} className="p-2.5 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: MATERIALS (Using Material Logic) */}
            {activeTab === 'materials' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="bg-amber-50 border border-amber-100 p-6 rounded-[2.5rem] flex items-center gap-4">
                        <Info className="w-6 h-6 text-amber-600" />
                        <div className="text-amber-800 text-sm font-medium">
                            <strong className="block text-amber-900 font-black mb-1">Hammadde Deposu Hakkında</strong>
                            Buradaki malzemeler web sitesinde müşterilere görünmez. Sadece üretim reçetelerinde (BOM) bileşen olarak kullanılır.
                        </div>
                    </div>

                    <div className="flex justify-between items-center bg-white p-4 rounded-[2.5rem] border border-slate-200 shadow-sm">
                        <div className="relative flex-1 max-w-md ml-4">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                            <input
                                type="text"
                                placeholder="Hammadde ara..."
                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-indigo-500 font-bold text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => handleOpenMaterialModal()}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20 mr-2"
                        >
                            <Plus className="w-4 h-4" /> YENİ HAMMADDE EKLE
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredMaterials.map(m => (
                            <div key={m.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                                    <Package className="w-32 h-32" />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-black text-lg text-slate-800 uppercase tracking-tight">{m.name}</h3>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-lg mt-1 inline-block">
                                                {m.smartCode || 'KOD YOK'}
                                            </span>
                                        </div>
                                        <span className={`text-[10px] px-2 py-1 rounded-lg font-black uppercase ${m.stock <= m.minStock ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-emerald-100 text-emerald-600'}`}>
                                            {m.stock <= m.minStock ? 'Kritik Stok' : 'Stok İyi'}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div className="bg-slate-50 p-3 rounded-2xl">
                                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mevcut Stok</div>
                                            <div className="text-xl font-black text-slate-900">{m.stock} <span className="text-xs text-slate-500 font-bold">{m.unit}</span></div>
                                        </div>
                                        <div className="bg-slate-50 p-3 rounded-2xl">
                                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Birim Maliyet</div>
                                            <div className="text-xl font-black text-slate-900">{m.cost} ₺</div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button onClick={() => handleOpenMaterialModal(m)} className="flex-1 bg-white border-2 border-slate-100 py-3 rounded-xl font-bold text-xs text-slate-600 hover:border-indigo-500 hover:text-indigo-600 transition-all flex items-center justify-center gap-2">
                                            <Edit3 className="w-4 h-4" /> DÜZENLE
                                        </button>
                                        <button onClick={() => handleDeleteMaterial(m.id)} className="w-12 bg-red-50 text-red-400 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB CONTENT: PRODUCTION (Unified Production Wizard) */}
            {activeTab === 'production' && (
                <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
                    <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-12 opacity-5">
                            <Factory className="w-64 h-64" />
                        </div>

                        <div className="relative z-10 space-y-8">
                            <div>
                                <h3 className="text-3xl font-black tracking-tighter italic">Üretim ve Paketleme İstasyonu</h3>
                                <p className="text-slate-400 font-medium mt-2 max-w-xl">
                                    Depodaki hammaddeleri (kavrulmuş fındık, ambalaj vb.) kullanarak satışa hazır Web Ürünleri üretin.
                                    Bu işlem hammadde stoğunu düşürür, ürün stoğunu artırır.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end bg-white/5 p-8 rounded-[2rem] border border-white/10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest ml-1">Üretilecek Ürün</label>
                                    <select
                                        className="w-full bg-slate-800 border border-slate-700 p-5 rounded-[1.5rem] outline-none focus:border-amber-500 transition-all font-black text-white text-lg appearance-none"
                                        value={selectedProductForPkg?.id || ''}
                                        onChange={(e) => {
                                            const prod = products.find(p => p.id === e.target.value);
                                            setSelectedProductForPkg(prod || null);
                                        }}
                                    >
                                        <option value="" className="text-slate-500">Seçiniz...</option>
                                        {products.filter(p => p.bom && p.bom.length > 0).map(p => (
                                            <option key={p.id} value={p.id}>{p.name} ({p.weight})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest ml-1">Üretim Miktarı (Adet)</label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="number"
                                            min="1"
                                            className="w-full bg-slate-800 border border-slate-700 p-5 rounded-[1.5rem] outline-none focus:border-amber-500 transition-all font-black text-white text-lg"
                                            value={pkgQuantity || ''}
                                            onChange={(e) => setPkgQuantity(Number(e.target.value))}
                                        />
                                    </div>
                                </div>
                            </div>

                            {selectedProductForPkg && (
                                <div className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-[2rem] space-y-6 animate-in slide-in-from-bottom-2">
                                    <div className="flex items-center gap-2">
                                        <ClipboardList className="w-5 h-5 text-emerald-400" />
                                        <h4 className="text-sm font-black uppercase tracking-widest text-emerald-400">Reçete Analizi & Gereksinimler</h4>
                                    </div>

                                    <div className="space-y-3">
                                        {(selectedProductForPkg.bom || []).map((item, idx) => {
                                            const material = materials.find(m => m.id === item.materialId);
                                            const totalNeeded = item.quantity * pkgQuantity;
                                            const hasEnough = material ? material.stock >= totalNeeded : false;

                                            return (
                                                <div key={idx} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                                                    <div>
                                                        <div className="font-bold text-white">{material?.name || 'Bilinmeyen'}</div>
                                                        <div className="text-[10px] text-slate-400 font-medium">Birim başı: {item.quantity} {material?.unit}</div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`font-black text-lg ${hasEnough ? 'text-emerald-400' : 'text-red-400'}`}>
                                                            {totalNeeded.toFixed(2)} {material?.unit}
                                                        </div>
                                                        <div className="text-[9px] text-slate-500 uppercase font-bold">DEPO: {material?.stock}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <button
                                        onClick={executeProduction}
                                        disabled={isPkgExecuting || pkgQuantity < 1}
                                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 py-6 rounded-[1.5rem] font-black text-lg transition-all shadow-2xl shadow-emerald-500/20 uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-50 mt-4"
                                    >
                                        {isPkgExecuting ? 'İŞLENİYOR...' : (
                                            <>
                                                <Zap className="w-6 h-6 fill-current" />
                                                ÜRETİMİ ONAYLA VE STOKLARI GÜNCELLE
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}

                            {(!selectedProductForPkg && products.filter(p => p.bom && p.bom.length > 0).length === 0) && (
                                <div className="text-center p-8 bg-dashed bg-white/5 rounded-[2rem] border-2 border-dashed border-white/10 text-slate-400 font-bold">
                                    Henüz reçetesi (BOM) tanımlanmış ürün bulunmuyor. Önce Ürünler sekmesinden maliyet analizi ekleyin.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* PRODUCT MODAL */}
            {isProductModalOpen && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-6xl h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row">
                        {/* Left Info Panel */}
                        <div className="w-80 bg-slate-50 border-r border-slate-200 p-8 flex flex-col gap-6 overflow-y-auto">
                            <h3 className="font-black text-2xl text-slate-900 tracking-tighter">
                                {editingProduct?.id ? 'Ürün Düzenle' : 'Yeni Ürün'}
                            </h3>

                            <div className="aspect-square bg-slate-200 rounded-[2rem] relative overflow-hidden group cursor-pointer border-4 border-white shadow-sm">
                                {editingProduct?.image ? (
                                    <img src={editingProduct.image} className="w-full h-full object-cover" />
                                ) : <div className="w-full h-full flex items-center justify-center text-slate-400 font-black text-4xl uppercase">{editingProduct?.name?.substring(0, 2)}</div>}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <label className="cursor-pointer text-white font-black text-xs uppercase tracking-widest text-center">
                                        <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                                        Görsel Değiştir
                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Maliyet Özeti</div>
                                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase">Toplam Maliyet</div>
                                    <div className="text-2xl font-black text-slate-900">
                                        {tempBOM.reduce((acc, item) => {
                                            const m = materials.find(mat => mat.id === item.materialId);
                                            return acc + (item.quantity * (m?.cost || 0));
                                        }, 0).toFixed(2)} ₺
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Form Panel */}
                        <div className="flex-1 flex flex-col">
                            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                                <div className="flex gap-2">
                                    {['general', 'bom', 'pricing'].map(tab => (
                                        <button
                                            key={tab}
                                            onClick={() => setProductModalTab(tab as any)}
                                            className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${productModalTab === tab ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                        >
                                            {tab === 'general' ? 'Genel Bilgiler' : tab === 'bom' ? 'Reçete & Maliyet' : 'Fiyat & Stok'}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={() => setIsProductModalOpen(false)} className="p-3 bg-slate-50 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="flex-1 p-8 overflow-y-auto">
                                {productModalTab === 'general' && (
                                    <div className="space-y-6 max-w-2xl">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-400 uppercase">Ürün Adı</label>
                                            <input
                                                value={editingProduct?.name || ''}
                                                onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-indigo-500"
                                                placeholder="Örn: Çifte Kavrulmuş Fındık"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-400 uppercase">Kategori</label>
                                                <select
                                                    value={editingProduct?.category}
                                                    onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value as any })}
                                                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-indigo-500"
                                                >
                                                    {settings?.categories?.filter(c => c.id !== 'all').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-400 uppercase">Ağırlık Birimi</label>
                                                <input
                                                    value={editingProduct?.weight || ''}
                                                    onChange={e => setEditingProduct({ ...editingProduct, weight: e.target.value })}
                                                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-indigo-500"
                                                    placeholder="Örn: 1 kg"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-400 uppercase">Açıklama</label>
                                            <textarea
                                                value={editingProduct?.description || ''}
                                                onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-indigo-500 h-32 resize-none"
                                                placeholder="Ürün açıklaması..."
                                            />
                                        </div>
                                    </div>
                                )}

                                {productModalTab === 'bom' && (
                                    <div className="space-y-8">
                                        <div className="bg-indigo-50 p-6 rounded-[2rem] border border-indigo-100 flex items-center gap-4">
                                            <div className="bg-white p-3 rounded-xl text-indigo-600 shadow-sm"><ClipboardList className="w-6 h-6" /></div>
                                            <div>
                                                <h4 className="font-black text-indigo-900 text-lg">Reçete Oluşturucu</h4>
                                                <p className="text-xs font-bold text-indigo-400 uppercase">Bu ürünü üretmek için gereken hammaddeleri seçin.</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 items-end bg-white p-4 border border-slate-100 rounded-3xl shadow-lg shadow-slate-100">
                                            <div className="flex-1 space-y-2">
                                                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Hammadde</label>
                                                <select
                                                    value={newBOMItem.materialId}
                                                    onChange={e => setNewBOMItem({ ...newBOMItem, materialId: e.target.value })}
                                                    className="w-full bg-slate-50 p-4 rounded-2xl font-bold text-sm outline-none"
                                                >
                                                    <option value="">Seçiniz...</option>
                                                    {materials.map(m => <option key={m.id} value={m.id}>{m.name} (Stok: {m.stock} {m.unit})</option>)}
                                                </select>
                                            </div>
                                            <div className="w-32 space-y-2">
                                                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Miktar</label>
                                                <input
                                                    type="number" step="0.01"
                                                    value={newBOMItem.quantity || ''}
                                                    onChange={e => setNewBOMItem({ ...newBOMItem, quantity: parseFloat(e.target.value) })}
                                                    className="w-full bg-slate-50 p-4 rounded-2xl font-bold text-sm outline-none"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                            <button onClick={addBOMItem} className="bg-slate-900 text-white p-4 rounded-2xl hover:bg-black transition-all">
                                                <Plus className="w-5 h-5" />
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest pl-2">Eklenen Bileşenler</h4>
                                            {tempBOM.length === 0 ? (
                                                <div className="text-center py-10 text-slate-400 font-bold italic bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">Reçete boş.</div>
                                            ) : tempBOM.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-black text-slate-500">{idx + 1}</div>
                                                        <div>
                                                            <div className="font-bold text-slate-900">{item.component}</div>
                                                            <div className="text-xs font-bold text-slate-400">{item.quantity} {item.unit}</div>
                                                        </div>
                                                    </div>
                                                    <button onClick={() => removeBOMItem(idx)} className="text-red-400 hover:text-red-500 bg-red-50 p-2 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {productModalTab === 'pricing' && (
                                    <div className="space-y-6 max-w-xl">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-400 uppercase">Satış Fiyatı (₺)</label>
                                            <div className="flex gap-4">
                                                <input
                                                    type="number"
                                                    value={editingProduct?.price || ''}
                                                    onChange={e => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                                                    className="flex-1 bg-slate-900 text-white p-5 rounded-2xl font-black text-2xl outline-none"
                                                />
                                            </div>
                                        </div>

                                        <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                                            <h5 className="font-black text-amber-800 uppercase text-xs mb-4">Otomatik Fiyat Hesaplama</h5>
                                            <div className="flex gap-4 items-center">
                                                <div className="font-bold text-amber-900 text-sm">Kar Marjı %</div>
                                                <input
                                                    type="number"
                                                    value={targetMargin}
                                                    onChange={e => setTargetMargin(parseFloat(e.target.value))}
                                                    className="w-20 bg-white border border-amber-200 p-2 rounded-xl text-center font-bold"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const cost = tempBOM.reduce((acc, item) => {
                                                            const m = materials.find(mat => mat.id === item.materialId);
                                                            return acc + (item.quantity * (m?.cost || 0));
                                                        }, 0);
                                                        // MARGIN CALCULATION: Price = Cost / (1 - Margin%)
                                                        // Example: Cost 100, Margin 40% -> Price = 100 / 0.6 = 166.6
                                                        if (targetMargin >= 100) return; // Prevent division by zero or negative price
                                                        const suggested = cost / (1 - (targetMargin / 100));
                                                        setEditingProduct({ ...editingProduct, price: Math.ceil(suggested) });
                                                    }}
                                                    className="flex-1 bg-amber-500 text-white font-black text-xs uppercase py-3 rounded-xl hover:bg-amber-600 transition-all"
                                                >
                                                    Hesapla
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-400 uppercase">Mevcut Stok Adedi</label>
                                            <input
                                                type="number"
                                                value={editingProduct?.stock || ''}
                                                onChange={e => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) })}
                                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="p-8 border-t border-slate-100 bg-slate-50">
                                <button
                                    onClick={handleSaveProduct}
                                    className="w-full bg-emerald-600 text-white font-black text-lg py-5 rounded-3xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 uppercase tracking-widest"
                                >
                                    Kaydet ve Güncelle
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MATERIAL MODAL */}
            {isMaterialModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="font-black text-2xl text-slate-900 tracking-tighter">
                                {editingMaterial ? 'Malzeme Düzenle' : 'Yeni Hammadde'}
                            </h3>
                            <button onClick={() => setIsMaterialModalOpen(false)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleSaveMaterial} className="space-y-5">
                            <div>
                                <label className="block text-xs font-black uppercase text-slate-400 mb-2 ml-1">Malzeme Adı</label>
                                <input
                                    required
                                    value={materialFormData.name}
                                    onChange={e => setMaterialFormData({ ...materialFormData, name: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none focus:border-indigo-500"
                                    placeholder="Örn: Çiğ Fındık içi"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="block text-xs font-black uppercase text-slate-400 ml-1">Malzeme Tipi</label>
                                    <select
                                        value={materialFormData.type}
                                        onChange={e => {
                                            const newType = e.target.value;
                                            setMaterialFormData(prev => {
                                                // Auto-generate smart code logic
                                                const typeCode = newType.substring(0, 3).toUpperCase();
                                                const catCode = prev.category ? prev.category.substring(0, 3).toUpperCase() : 'GEN';
                                                const varCode = prev.variant ? prev.variant.substring(0, 3).toUpperCase() : 'STD';
                                                const smartCode = `${typeCode}-${catCode}-${varCode}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
                                                return { ...prev, type: newType, smartCode };
                                            });
                                        }}
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    >
                                        <option value="">Seçiniz</option>
                                        {(settings?.materialTypes || []).map((t: string) => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black uppercase text-slate-400 ml-1">Kategori</label>
                                    <select
                                        value={materialFormData.category}
                                        onChange={e => {
                                            const newCat = e.target.value;
                                            setMaterialFormData(prev => {
                                                const typeCode = prev.type ? prev.type.substring(0, 3).toUpperCase() : 'HMD';
                                                const catCode = newCat.substring(0, 3).toUpperCase();
                                                const varCode = prev.variant ? prev.variant.substring(0, 3).toUpperCase() : 'STD';
                                                const smartCode = `${typeCode}-${catCode}-${varCode}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
                                                return { ...prev, category: newCat, smartCode };
                                            });
                                        }}
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    >
                                        <option value="">Seçiniz</option>
                                        {(settings?.materialKinds || []).map((k: string) => <option key={k} value={k}>{k}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-black uppercase text-slate-400 ml-1">Varyant / Özellik</label>
                                <input
                                    value={materialFormData.variant}
                                    onChange={e => {
                                        const newVar = e.target.value;
                                        setMaterialFormData(prev => {
                                            const typeCode = prev.type ? prev.type.substring(0, 3).toUpperCase() : 'HMD';
                                            const catCode = prev.category ? prev.category.substring(0, 3).toUpperCase() : 'GEN';
                                            const varCode = newVar ? newVar.substring(0, 3).toUpperCase() : 'STD';
                                            const smartCode = `${typeCode}-${catCode}-${varCode}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
                                            return { ...prev, variant: newVar, smartCode };
                                        });
                                    }}
                                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    placeholder="Örn: Kavrulmuş, 500gr, vb."
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-black uppercase text-slate-400 ml-1">Akıllı Stok Kodu</label>
                                <div className="flex gap-2">
                                    <div className="flex-1 bg-slate-900 text-white p-4 rounded-2xl font-black text-center tracking-widest shadow-lg shadow-slate-900/10">
                                        {materialFormData.smartCode || '---'}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMaterialFormData(prev => {
                                                const typeCode = prev.type ? prev.type.substring(0, 3).toUpperCase() : 'HMD';
                                                const catCode = prev.category ? prev.category.substring(0, 3).toUpperCase() : 'GEN';
                                                const varCode = prev.variant ? prev.variant.substring(0, 3).toUpperCase() : 'STD';
                                                const smartCode = `${typeCode}-${catCode}-${varCode}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
                                                return { ...prev, smartCode };
                                            });
                                        }}
                                        className="bg-slate-100 p-4 rounded-2xl hover:bg-slate-200 transition-colors"
                                        title="Kodu Yenile"
                                    >
                                        <RefreshCw className="w-6 h-6 text-slate-600" />
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-black uppercase text-slate-400 mb-2 ml-1">Birim</label>
                                    <select
                                        value={materialFormData.unit}
                                        onChange={e => setMaterialFormData({ ...materialFormData, unit: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    >
                                        {(settings?.units || ['kg', 'Adet']).map((u: string) => <option key={u} value={u}>{u}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase text-slate-400 mb-2 ml-1">Birim Maliyet (₺)</label>
                                    <input
                                        type="number" step="0.01"
                                        value={materialFormData.cost}
                                        onChange={e => setMaterialFormData({ ...materialFormData, cost: parseFloat(e.target.value) })}
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-black uppercase text-slate-400 mb-2 ml-1">Mevcut Stok</label>
                                    <input
                                        type="number"
                                        value={materialFormData.stock}
                                        onChange={e => setMaterialFormData({ ...materialFormData, stock: parseFloat(e.target.value) })}
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase text-slate-400 mb-2 ml-1">Min. Stok Uyarısı</label>
                                    <input
                                        type="number"
                                        value={materialFormData.minStock}
                                        onChange={e => setMaterialFormData({ ...materialFormData, minStock: parseFloat(e.target.value) })}
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button type="submit" className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-sm shadow-xl shadow-indigo-600/20">
                                    {editingMaterial ? 'Değişiklikleri Kaydet' : 'Hammaddeyi Ekle'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
