'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ImageUpload from '@/components/ImageUpload';

export default function EditProductPage() {
    const params = useParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'syrli',
        weight: '',
        stock: '',
        featured: false,
        image: '',
    });

    useEffect(() => {
        const isLoggedIn = localStorage.getItem('admin_logged_in');
        if (!isLoggedIn) {
            router.push('/admin');
            return;
        }
        loadProduct();
    }, [params.id, router]);

    const getAuthHeaders = () => {
        const token = typeof document !== 'undefined' ? document.cookie
            .split('; ')
            .find(row => row.startsWith('admin_token='))
            ?.split('=')[1] : null;

        return {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        };
    };

    const loadProduct = async () => {
        try {
            const res = await fetch('/api/products', { headers: getAuthHeaders() });
            const data = await res.json();
            const product = (data.products || []).find((p: any) => p.id === params.id);

            if (product) {
                setFormData({
                    name: product.name,
                    description: product.description,
                    price: product.price.toString(),
                    category: product.category,
                    weight: product.weight,
                    stock: product.stock.toString(),
                    featured: product.featured,
                    image: product.image || '',
                });
            }
        } catch (error) {
            console.error('Error loading product:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch('/api/products', {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    id: params.id,
                    ...formData,
                    price: parseFloat(formData.price),
                    stock: parseInt(formData.stock),
                }),
            });

            if (res.ok) {
                alert('Ürün başarıyla güncellendi!');
                router.push('/admin/dashboard');
            } else {
                alert('Ürün güncellenirken hata oluştu!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Bir hata oluştu!');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl mb-4 block animate-bounce">🌰</span>
                    <p className="text-xl text-gray-600">Yükleniyor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/admin/dashboard"
                        className="inline-flex items-center gap-2 text-amber-700 hover:text-amber-800 font-semibold mb-4"
                    >
                        ← Geri Dön
                    </Link>
                    <h1 className="text-4xl font-bold text-gradient">Ürün Düzenle</h1>
                    <p className="text-gray-600 mt-2">Ürün bilgilerini güncelleyin</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 border border-amber-100">
                    <div className="space-y-6">
                        {/* Ürün Adı */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2">
                                Ürün Adı *
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                placeholder="Örn: Premium Sürlü Fındık"
                                required
                            />
                        </div>

                        {/* Açıklama */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-bold text-gray-700 mb-2">
                                Açıklama *
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                placeholder="Ürün hakkında detaylı bilgi..."
                                required
                            />
                        </div>

                        {/* Image Upload */}
                        <ImageUpload
                            currentImage={formData.image}
                            onImageChange={(imageDataUrl) => setFormData(prev => ({ ...prev, image: imageDataUrl }))}
                        />

                        {/* Kategori ve Ağırlık */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="category" className="block text-sm font-bold text-gray-700 mb-2">
                                    Kategori *
                                </label>
                                <select
                                    id="category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                    required
                                >
                                    <option value="syrli">Sürlü Fındık</option>
                                    <option value="kabuklu">Kabuklu Fındık</option>
                                    <option value="cig">Çiğ Fındık</option>
                                    <option value="kavrulmush">Kavrulmuş Fındık</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="weight" className="block text-sm font-bold text-gray-700 mb-2">
                                    Ağırlık *
                                </label>
                                <input
                                    id="weight"
                                    name="weight"
                                    type="text"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                    placeholder="Örn: 1 kg"
                                    required
                                />
                            </div>
                        </div>

                        {/* Fiyat ve Stok */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="price" className="block text-sm font-bold text-gray-700 mb-2">
                                    Fiyat (₺) *
                                </label>
                                <input
                                    id="price"
                                    name="price"
                                    type="number"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                    placeholder="150.00"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="stock" className="block text-sm font-bold text-gray-700 mb-2">
                                    Stok Adedi *
                                </label>
                                <input
                                    id="stock"
                                    name="stock"
                                    type="number"
                                    value={formData.stock}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                    placeholder="50"
                                    required
                                />
                            </div>
                        </div>

                        {/* Öne Çıkan */}
                        <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border-2 border-amber-200">
                            <input
                                id="featured"
                                name="featured"
                                type="checkbox"
                                checked={formData.featured}
                                onChange={handleChange}
                                className="w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                            />
                            <label htmlFor="featured" className="text-sm font-semibold text-gray-700">
                                ⭐ Bu ürünü anasayfada öne çıkar
                            </label>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 mt-8">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? 'Kaydediliyor...' : '✓ Değişiklikleri Kaydet'}
                        </button>
                        <Link
                            href="/admin/dashboard"
                            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-4 rounded-lg font-bold text-lg text-center transition-all"
                        >
                            İptal
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
