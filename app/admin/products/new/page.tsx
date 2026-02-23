'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ImageUpload from '@/components/ImageUpload';

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    ...formData,
                    price: parseFloat(formData.price),
                    stock: parseInt(formData.stock),
                    image: formData.image || '🌰',
                }),
            });

            if (res.ok) {
                alert('Ürün başarıyla eklendi!');
                router.push('/admin/dashboard');
            } else {
                alert('Ürün eklenirken hata oluştu!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Bir hata oluştu!');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        }));
    };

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
                    <h1 className="text-4xl font-bold text-gradient">Yeni Ürün Ekle</h1>
                    <p className="text-gray-600 mt-2">Fındık ürününüzün bilgilerini doldurun</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8">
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
                            disabled={loading}
                            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Ekleniyor...' : '✓ Ürünü Ekle'}
                        </button>
                        <Link
                            href="/admin/dashboard"
                            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-4 rounded-lg font-bold text-lg text-center transition-all"
                        >
                            İptal
                        </Link>
                    </div>
                </form>

                {/* Info Box */}
                <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                        <strong>💡 İpucu:</strong> Ürün resmi yükleyebilir veya varsayılan fındık icon'unu kullanabilirsiniz.
                        Resimler base64 formatında kaydedilir.
                    </p>
                </div>
            </div>
        </div>
    );
}
