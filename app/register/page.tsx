'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { User, Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Kayıt başarılı! Hoş geldiniz.');
                localStorage.setItem('user', JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
            } else {
                toast.error(data.error || 'Kayıt başarısız oldu.');
            }
        } catch (error) {
            toast.error('Bağlantı hatası oluştu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-20">
            <div className="max-w-5xl w-full grid lg:grid-cols-2 bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
                {/* Sol Panel: Görsel ve Bilgi */}
                <div className="relative hidden lg:block bg-slate-900 p-12 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-600/20 to-transparent"></div>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                        <div>
                            <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white text-2xl mb-8">🌰</div>
                            <h2 className="text-4xl font-black text-white leading-tight mb-4">
                                biesbifındık <br /> Dünyasına Katılın
                            </h2>
                            <p className="text-slate-400 text-lg">Hemen üye olun, taze ve doğal fındık çeşitlerimize özel avantajlarla ulaşın.</p>
                        </div>

                        <div className="space-y-6">
                            {[
                                'Hızlı Sipariş ve Takip',
                                'Size Özel Kampanyalar',
                                'Sipariş Geçmişi Görüntüleme',
                                'Güvenli Ödeme Altyapısı'
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 text-slate-300 font-bold">
                                    <CheckCircle2 className="w-5 h-5 text-amber-500" />
                                    {item}
                                </div>
                            ))}
                        </div>

                        <div className="text-slate-500 text-sm italic">
                            Başiskele, Kocaeli'den taze taze sofranıza...
                        </div>
                    </div>

                    {/* Arka plan dekoratif öğe */}
                    <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px]"></div>
                </div>

                {/* Sağ Panel: Form */}
                <div className="p-8 md:p-16">
                    <div className="mb-10 text-center lg:text-left">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Yeni Hesap Oluştur</h1>
                        <p className="text-slate-500 font-medium">Birkaç saniye içinde üye olabilirsiniz.</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Ad Soyad</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-amber-500 transition-colors" />
                                <input
                                    required
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Örn: Ahmet Yılmaz"
                                    className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">E-Posta Adresi</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-amber-500 transition-colors" />
                                <input
                                    required
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="ornek@mail.com"
                                    className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Şifre</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-amber-500 transition-colors" />
                                <input
                                    required
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
                                />
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black text-lg hover:bg-black shadow-xl shadow-slate-900/20 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {loading ? 'HESAP OLUŞTURULUYOR...' : (
                                <>
                                    KAYIT OL
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-50 text-center">
                        <p className="text-slate-500 font-bold">Zaten hesabınız var mı?</p>
                        <Link href="/login" className="text-amber-600 font-black mt-2 inline-block hover:underline">Giriş Yap</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
