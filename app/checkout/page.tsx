
'use client';

import { useCart } from '@/lib/context/CartContext';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast, Toaster } from 'react-hot-toast';
import { cities, districtsByCity, neighborhoodsByDistrict } from '@/lib/turkeyAddressData';

export default function CheckoutPage() {
    const { cart, getCartTotal, clearCart } = useCart();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState<{ amount: number, type: 'percentage' | 'fixed' } | null>(null);
    const [applyingCoupon, setApplyingCoupon] = useState(false);
    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
    const paymentMethod = watch('paymentMethod', 'bank_transfer');
    const selectedCity = watch('city');
    const selectedDistrict = watch('district');

    const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
    const [availableNeighborhoods, setAvailableNeighborhoods] = useState<string[]>([]);

    useEffect(() => {
        setIsClient(true);
        // Oturum açmış kullanıcı bilgilerini yükle
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                setValue('fullName', user.name || '');
                setValue('email', user.email || user.username || '');
            } catch (e) { }
        }
    }, [setValue]);

    // Şehir değiştiğinde ilçeleri güncelle
    useEffect(() => {
        if (selectedCity) {
            setAvailableDistricts(districtsByCity[selectedCity] || []);
            setValue('district', ''); // İlçe seçimini sıfırla
            setValue('neighborhood', ''); // Mahalle seçimini sıfırla
        } else {
            setAvailableDistricts([]);
        }
    }, [selectedCity, setValue]);

    // İlçe değiştiğinde mahalleleri güncelle
    useEffect(() => {
        if (selectedDistrict && selectedCity) {
            // @ts-ignore
            import('@/lib/turkeyAddressData').then(({ getNeighborhoods }) => {
                setAvailableNeighborhoods(getNeighborhoods(selectedCity, selectedDistrict) || []);
            });
            setValue('neighborhood', ''); // Mahalle seçimini sıfırla
        } else {
            setAvailableNeighborhoods([]);
        }
    }, [selectedDistrict, selectedCity, setValue]);

    if (!isClient) return null;
    if (cart.length === 0) return <div className="text-center py-20 font-bold text-gray-400">Sepetiniz boş.</div>;

    // MOQ Kontrolü
    const moqErrors = cart.filter(item => {
        const product: any = item.product;
        const moq = product.moq || 1;
        return item.quantity < moq;
    });

    if (moqErrors.length > 0) {
        return (
            <div className="container mx-auto p-8 text-center max-w-2xl mt-10 border rounded-lg shadow-lg bg-red-50 border-red-200">
                <h2 className="text-red-700 text-2xl font-bold mb-4">⚠️ Minimum Sipariş (MOQ) Hatası</h2>
                <p className="text-gray-700 mb-4">Aşağıdaki ürünler için toptan satış politikamız gereği minimum adet limitini karşılamıyorsunuz:</p>
                <ul className="text-left bg-white p-4 rounded border border-red-100 divide-y divide-red-50">
                    {moqErrors.map(item => {
                        const product: any = item.product;
                        return (
                            <li key={product.id} className="py-2 flex justify-between">
                                <span className="font-medium text-gray-800">{product.name}</span>
                                <div className="text-sm">
                                    <span className="text-red-600 font-bold">Mevcut: {item.quantity}</span>
                                    <span className="mx-2 text-gray-300">|</span>
                                    <span className="text-green-600 font-bold">Gereken: {product.moq || 1}</span>
                                </div>
                            </li>
                        )
                    })}
                </ul>
                <button
                    onClick={() => router.push('/cart')}
                    className="mt-6 px-6 py-2 bg-red-600 text-white font-bold rounded hover:bg-red-700 transition"
                >
                    Sepete Dön ve Düzenle
                </button>
            </div>
        );
    }

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const payload = {
                ...data,
                items: cart.map(i => ({
                    id: i.product.id,
                    quantity: i.quantity,
                    variant: i.selectedVariant ? {
                        weight: i.selectedVariant.weight,
                        price: i.selectedVariant.price,
                        stock: (i.product.weightVariants?.find(v => v.weight === i.selectedVariant?.weight))?.stock || 0
                    } : undefined
                })),
                acceptedLegal: true
            };

            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await res.json();

            if (!res.ok) {
                if (result.fieldErrors) {
                    const firstError = Object.values(result.fieldErrors)[0];
                    throw new Error(String(firstError));
                }
                throw new Error(result.error || 'Bir hata oluştu');
            }

            clearCart();
            toast.success('Sipariş başarıyla alındı!', { duration: 2000 });

            if (data.paymentMethod === 'credit_card') {
                // Iyzico similasyonu için ufak bir bekleme
                setTimeout(() => {
                    router.push(`/checkout/success?id=${result.orderId}`);
                }, 500);
            } else {
                router.push(`/checkout/success?id=${result.orderId}`);
            }

        } catch (error: any) {
            toast.error(error.message, { duration: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const handleApplyCoupon = async () => {
        if (!couponCode) return;
        setApplyingCoupon(true);
        try {
            const res = await fetch('/api/coupons/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: couponCode })
            });
            const data = await res.json();
            if (res.ok) {
                setDiscount({ amount: data.discount, type: data.type });
                toast.success('Kupon uygulandı!');
            } else {
                toast.error(data.error);
            }
        } catch (e) {
            toast.error('Kupon uygulanamadı');
        } finally {
            setApplyingCoupon(false);
        }
    };

    const calculateDiscountedTotal = () => {
        const total = getCartTotal();
        if (!discount) return total;
        if (discount.type === 'percentage') {
            return total * (1 - discount.amount / 100);
        } else {
            return Math.max(0, total - discount.amount);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <Toaster position="top-center" toastOptions={{ duration: 2000 }} />
            <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12">

                {/* Sol: Form */}
                <div>
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-3xl font-bold mb-8 text-gray-800 border-b pb-4">Fatura ve Teslimat</h2>

                        <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Firma Adı (Opsiyonel)</label>
                                <input {...register('companyName')} placeholder="Şirketiniz Ltd. Şti." className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition" />
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
                                    <input {...register('fullName', { required: true })} placeholder="Adınız Soyadınız" className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition" />
                                    {errors.fullName && <span className="text-red-500 text-xs mt-1">Zorunlu alan</span>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                                    <input {...register('phone', { required: true })} placeholder="0555 123 45 67" className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition" />
                                    {errors.phone && <span className="text-red-500 text-xs mt-1">Zorunlu alan</span>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
                                <input {...register('email', { required: true })} placeholder="ornek@sirket.com" className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Açık Adres</label>
                                <textarea {...register('address', { required: true })} placeholder="Mahalle, Cadde, Sokak, No..." className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 h-32 focus:ring-2 focus:ring-amber-500 outline-none transition" />
                            </div>

                            <div className="grid md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Şehir</label>
                                    <select
                                        {...register('city', { required: true })}
                                        className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition"
                                    >
                                        <option value="">İl Seçiniz</option>
                                        {cities.map(city => (
                                            <option key={city} value={city}>{city}</option>
                                        ))}
                                    </select>
                                    {errors.city && <span className="text-red-500 text-xs mt-1">Zorunlu alan</span>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">İlçe</label>
                                    <select
                                        {...register('district', { required: true })}
                                        disabled={!availableDistricts.length}
                                        className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition disabled:opacity-50"
                                    >
                                        <option value="">İlçe Seçiniz</option>
                                        {availableDistricts.map(dist => (
                                            <option key={dist} value={dist}>{dist}</option>
                                        ))}
                                    </select>
                                    {errors.district && <span className="text-red-500 text-xs mt-1">Zorunlu alan</span>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mahalle</label>
                                    <select
                                        {...register('neighborhood', { required: availableNeighborhoods.length > 0 })}
                                        disabled={!availableNeighborhoods.length}
                                        className="w-full border-gray-200 bg-gray-50 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 outline-none transition disabled:opacity-50"
                                    >
                                        <option value="">{availableNeighborhoods.length ? 'Mahalle Seçiniz' : 'Mahalle Seçiniz'}</option>
                                        {availableNeighborhoods.map(mah => (
                                            <option key={mah} value={mah}>{mah}</option>
                                        ))}
                                    </select>
                                    {availableNeighborhoods.length > 0 && errors.neighborhood && <span className="text-red-500 text-xs mt-1">Zorunlu alan</span>}
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-gray-100">
                                <h3 className="font-bold text-lg mb-4 text-gray-800">Ödeme Yöntemi</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <label className="border p-4 rounded-xl cursor-pointer transition-all hover:bg-gray-50 has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50 has-[:checked]:shadow-md">
                                        <div className="flex items-center gap-3">
                                            <input type="radio" value="bank_transfer" {...register('paymentMethod')} defaultChecked className="text-amber-600 focus:ring-amber-500 h-5 w-5" />
                                            <span className="font-medium text-gray-700">Havale / EFT</span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 pl-8">Sipariş sonrası IBAN bilgileri iletilecektir.</p>
                                    </label>

                                    <label className="border p-4 rounded-xl cursor-pointer transition-all hover:bg-gray-50 has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50 has-[:checked]:shadow-md">
                                        <div className="flex items-center gap-3">
                                            <input type="radio" value="credit_card" {...register('paymentMethod')} className="text-amber-600 focus:ring-amber-500 h-5 w-5" />
                                            <span className="font-medium text-gray-700">Kredi Kartı</span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 pl-8">Güvenli 3D ödeme (Iyzico altyapısı).</p>
                                    </label>
                                </div>

                                {/* Kredi Kartı Detayları */}
                                {paymentMethod === 'credit_card' && (
                                    <div className="mt-6 p-6 bg-slate-900 rounded-3xl space-y-4 animate-in fade-in slide-in-from-top-4 duration-500 shadow-2xl overflow-hidden relative group">
                                        <div className="absolute top-0 right-0 p-4 opacity-20 transform translate-x-4 -translate-y-4">
                                            <span className="text-6xl text-white">💳</span>
                                        </div>
                                        <h4 className="text-xs font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                                            <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                                            Kart Bilgileri
                                        </h4>
                                        <div className="space-y-4">
                                            <input
                                                type="text"
                                                placeholder="Kart Üzerindeki İsim"
                                                className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition"
                                                required={paymentMethod === 'credit_card'}
                                            />
                                            <input
                                                type="text"
                                                placeholder="Kart Numarası"
                                                maxLength={16}
                                                className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl p-3 text-sm font-mono tracking-widest focus:ring-2 focus:ring-amber-500 outline-none transition"
                                                required={paymentMethod === 'credit_card'}
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <input
                                                    type="text"
                                                    placeholder="AA/YY"
                                                    maxLength={5}
                                                    className="bg-slate-800/50 border border-slate-700 text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition"
                                                    required={paymentMethod === 'credit_card'}
                                                />
                                                <input
                                                    type="password"
                                                    placeholder="CVV"
                                                    maxLength={3}
                                                    className="bg-slate-800/50 border border-slate-700 text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition"
                                                    required={paymentMethod === 'credit_card'}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100 text-sm">
                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" {...register('acceptedLegal', { required: true })} className="mt-1 h-4 w-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
                                    <span className="text-gray-600">
                                        <Link href="/legal/mss" className="underline text-amber-800 font-medium hover:text-amber-900">Ön Bilgilendirme Formu</Link>nu ve <Link href="/legal/mss" className="underline text-amber-800 font-medium hover:text-amber-900">Mesafeli Satış Sözleşmesi</Link>ni okudum, anladım ve onaylıyorum.
                                    </span>
                                </label>
                                {errors.acceptedLegal && <span className="text-red-500 font-bold block mt-2 animate-pulse">Lütfen sözleşmeyi onaylayınız.</span>}
                            </div>
                        </form>
                    </div>
                </div>

                {/* Sağ: Sepet Özeti */}
                <div className="lg:sticky lg:top-8 h-fit">
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100">
                        <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center justify-between">
                            <span>Sipariş Özeti</span>
                            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{cart.length} Kalem Ürün</span>
                        </h3>

                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {cart.map((item, idx) => {
                                const price = item.selectedVariant ? item.selectedVariant.price : item.product.price;
                                const weight = item.selectedVariant ? item.selectedVariant.weight : item.product.weight;
                                const itemKey = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.weight}` : item.product.id;

                                return (
                                    <div key={itemKey} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-0 group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 group-hover:scale-110 transition-transform">
                                                <img src={item.product.image} className="w-full h-full object-cover" alt="" />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-800 text-sm leading-tight">{item.product.name}</p>
                                                <div className="flex flex-col gap-0.5 mt-1">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.quantity} Adet × {price.toLocaleString()} ₺</p>
                                                    {item.selectedVariant && (
                                                        <span className="text-[10px] text-amber-600 font-black uppercase tracking-tighter">VARYANT: {weight}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="font-black text-slate-900 text-sm">{(price * item.quantity).toLocaleString()} ₺</span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ara Toplam</span>
                                <span className="font-bold text-slate-700">{getCartTotal().toLocaleString()} ₺</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kargo</span>
                                <span className="font-black text-emerald-500 text-xs">ÜCRETSİZ</span>
                            </div>

                            <div className="pt-4 pb-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">İndirim Kuponu</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        placeholder="KUPON KODU"
                                        className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-amber-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleApplyCoupon}
                                        disabled={applyingCoupon}
                                        className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all disabled:opacity-50"
                                    >
                                        Uygula
                                    </button>
                                </div>
                            </div>

                            {discount && (
                                <div className="flex justify-between items-center text-emerald-600 bg-emerald-50 p-3 rounded-xl border border-emerald-100 italic">
                                    <span className="text-[10px] font-black uppercase tracking-widest">Kupon İndirimi</span>
                                    <span className="font-bold">
                                        -{discount.type === 'percentage' ? `%${discount.amount}` : `${discount.amount} ₺`}
                                    </span>
                                </div>
                            )}

                            <div className="flex justify-between items-center text-3xl font-black text-amber-700 mt-6 pt-6 border-t border-slate-100">
                                <span>Toplam</span>
                                <span>{calculateDiscountedTotal().toLocaleString()} ₺</span>
                            </div>
                        </div>

                        <button
                            form="checkout-form"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white font-black py-5 rounded-[1.5rem] mt-8 hover:bg-black transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group transform active:scale-95"
                        >
                            {loading ? (
                                <div className="flex items-center gap-3">
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                                    <span className="text-xs uppercase tracking-widest">Sipariş İşleniyor...</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm uppercase tracking-widest">GÜVENLİ ÖDEMEYİ TAMAMLA</span>
                                    <span className="text-xl group-hover:translate-x-1 transition-transform">→</span>
                                </div>
                            )}
                        </button>

                        <div className="mt-8 flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2 opacity-100">
                                <img src="https://www.iyzico.com/assets/images/content/logo.svg" className="h-4" alt="Iyzico" />
                            </div>
                            <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] text-center">
                                256-BIT SSL GÜVENLİ ÖDEME SİSTEMİ
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
