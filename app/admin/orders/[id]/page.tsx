'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Order {
    id: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    city: string;
    notes?: string;
    total: number;
    status: 'pending' | 'processing' | 'shipped' | 'delivered';
    createdAt: string;
    items: any[];
}

export default function OrderDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [trackingNumber, setTrackingNumber] = useState('');

    useEffect(() => {
        const isLoggedIn = localStorage.getItem('admin_logged_in');
        if (!isLoggedIn) {
            router.push('/admin');
            return;
        }
        loadOrder();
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

    const loadOrder = async () => {
        try {
            const res = await fetch('/api/orders', { headers: getAuthHeaders() });
            const data = await res.json();
            const foundOrder = (data.orders || []).find((o: any) => o.id === params.id);
            if (foundOrder) {
                setOrder(foundOrder);
                setTrackingNumber(foundOrder.trackingNumber || '');
            } else {
                setOrder(null);
            }
        } catch (error) {
            console.error('Error loading order:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (newStatus: string) => {
        if (!order) return;

        try {
            const res = await fetch('/api/orders', {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    id: order.id,
                    status: newStatus,
                    trackingNumber: newStatus === 'shipped' ? trackingNumber : undefined
                }),
            });

            if (res.ok) {
                loadOrder();
                alert('Sipariş durumu güncellendi ve müşteriye email gönderildi.');
            }
        } catch (error) {
            console.error('Error updating order:', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'processing': return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'shipped': return 'bg-purple-100 text-purple-800 border-purple-300';
            case 'delivered': return 'bg-green-100 text-green-800 border-green-300';
            default: return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'pending': return 'Bekliyor';
            case 'processing': return 'Hazırlanıyor';
            case 'shipped': return 'Kargoda';
            case 'delivered': return 'Teslim Edildi';
            default: return status;
        }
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

    if (!order) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <span className="text-9xl mb-4 block">😕</span>
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Sipariş Bulunamadı</h2>
                    <Link href="/admin/dashboard" className="btn-primary">
                        Dashboard'a Dön
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/admin/dashboard"
                        className="inline-flex items-center gap-2 text-amber-700 hover:text-amber-800 font-semibold mb-4"
                    >
                        ← Dashboard'a Geri Dön
                    </Link>
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-gradient mb-2">
                                Sipariş Detayı
                            </h1>
                            <p className="text-gray-600">#{order.id}</p>
                        </div>
                        <div className={`px-6 py-3 rounded-lg border-2 font-bold text-lg ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                        </div>
                    </div>
                </div>

                {/* Timeline */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-amber-100">
                    <h2 className="text-2xl font-bold mb-6 text-gray-800">📅 Sipariş Durumu</h2>
                    <div className="relative">
                        <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-200"></div>

                        <div className="space-y-6">
                            {['pending', 'processing', 'shipped', 'delivered'].map((status, index) => {
                                const statusValues = ['pending', 'processing', 'shipped', 'delivered'];
                                const currentIndex = statusValues.indexOf(order.status);
                                const isCompleted = index <= currentIndex;
                                const isCurrent = index === currentIndex;

                                return (
                                    <div key={status} className="relative flex items-center gap-4">
                                        <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 ${isCompleted
                                            ? 'bg-green-500 border-green-600 text-white'
                                            : 'bg-gray-200 border-gray-300 text-gray-500'
                                            } ${isCurrent ? 'animate-pulse ring-4 ring-green-200' : ''}`}>
                                            {isCompleted ? '✓' : index + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className={`font-bold ${isCompleted ? 'text-gray-800' : 'text-gray-500'}`}>
                                                {getStatusText(status)}
                                            </p>
                                            {isCurrent && (
                                                <p className="text-sm text-green-600 font-semibold">Mevcut Durum</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-8">
                    {/* Customer Info */}
                    <div className="bg-white rounded-2xl shadow-lg p-8 border border-amber-100">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">👤 Müşteri Bilgileri</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Ad Soyad</p>
                                <p className="font-semibold text-gray-800">{order.customerName}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">E-posta</p>
                                <p className="font-semibold text-gray-800">{order.customerEmail}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Telefon</p>
                                <p className="font-semibold text-gray-800">{order.customerPhone}</p>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Info */}
                    <div className="bg-white rounded-2xl shadow-lg p-8 border border-amber-100">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">📍 Teslimat Bilgileri</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Şehir</p>
                                <p className="font-semibold text-gray-800">{order.city}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Adres</p>
                                <p className="font-semibold text-gray-800">{order.address}</p>
                            </div>
                            {order.notes && (
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Sipariş Notu</p>
                                    <p className="font-semibold text-gray-800 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                                        {order.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-amber-100">
                    <h2 className="text-2xl font-bold mb-6 text-gray-800">🛍️ Sipariş Ürünleri</h2>
                    <div className="space-y-4">
                        {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                                        <span className="text-3xl">🌰</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800">{item.product.name}</p>
                                        <p className="text-sm text-gray-500">{item.product.weight}</p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {item.quantity} × {item.product.price} ₺
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-gradient">
                                        {item.quantity * item.product.price} ₺
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t-2 border-gray-200">
                        <div className="flex justify-between items-center">
                            <span className="text-xl font-bold text-gray-800">Toplam Tutar:</span>
                            <span className="text-3xl font-bold text-gradient">{order.total} ₺</span>
                        </div>
                    </div>
                </div>

                {/* Status Update */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-amber-100">
                    <h2 className="text-2xl font-bold mb-6 text-gray-800">🔄 Sipariş Durumunu Güncelle</h2>

                    {/* Tracking Number Input */}
                    <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
                        <label className="block text-sm font-bold text-amber-900 mb-2">Kargo Takip Numarası</label>
                        <input
                            type="text"
                            value={trackingNumber}
                            onChange={(e) => setTrackingNumber(e.target.value)}
                            placeholder="Kargo takip numarasını buraya girin..."
                            className="w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:border-amber-500 outline-none transition-all"
                        />
                        <p className="text-xs text-amber-700 mt-2">
                            * Durumu "Kargoda" olarak güncellediğinizde bu numara müşteriye email ile iletilecektir.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-4">
                        {['pending', 'processing', 'shipped', 'delivered'].map((status) => (
                            <button
                                key={status}
                                onClick={() => handleUpdateStatus(status as any)}
                                className={`py-4 rounded-lg font-bold text-center transition-all border-2 ${order.status === status
                                    ? getStatusColor(status) + ' scale-105 shadow-md'
                                    : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {getStatusText(status)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Order Info */}
                <div className="mt-8 bg-blue-50 border-2 border-blue-200 rounded-xl p-6 flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4">
                    <div>
                        <p className="text-sm text-blue-900">
                            <strong>📅 Sipariş Tarihi:</strong> {new Date(order.createdAt).toLocaleString('tr-TR')}
                        </p>
                        {(order as any).updatedAt && (
                            <p className="text-sm text-blue-800 mt-1">
                                <strong>🔄 Son Güncelleme:</strong> {new Date((order as any).updatedAt).toLocaleString('tr-TR')}
                            </p>
                        )}
                    </div>
                    {(order as any).trackingNumber && (
                        <div className="bg-white px-4 py-2 rounded-lg border border-blue-300">
                            <p className="text-sm font-bold text-blue-900">📦 Takip No: {(order as any).trackingNumber}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
