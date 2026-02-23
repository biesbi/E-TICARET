'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Mail, Lock, ArrowRight, ShieldCheck, User } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Giriş başarılı! Hoş geldiniz.');
                localStorage.setItem('user', JSON.stringify(data.user));

                // Role göre yönlendirme
                setTimeout(() => {
                    if (data.user.role === 'admin') {
                        window.location.href = '/admin/dashboard';
                    } else {
                        window.location.href = '/';
                    }
                }, 800);
            } else {
                toast.error(data.error || 'Giriş bilgileri hatalı.');
            }
        } catch (error) {
            toast.error('Bağlantı hatası oluştu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-20">
            <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 p-8 md:p-12">
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-amber-600 rounded-3xl flex items-center justify-center text-white text-3xl mx-auto mb-6 shadow-xl shadow-amber-600/20">🌰</div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Tekrar Hoş Geldiniz</h1>
                    <p className="text-slate-500 font-medium">Hesabınıza giriş yaparak fındık alışverişine devam edin.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">E-Posta Adresi veya Kullanıcı Adı</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-amber-500 transition-colors" />
                            <input
                                required
                                type="text"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ornek@mail.com"
                                className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-700 placeholder:text-slate-300"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Şifre</label>
                            <Link href="#" className="text-[10px] font-black text-amber-600 uppercase tracking-widest hover:underline">Şifremi Unuttum</Link>
                        </div>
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
                        {loading ? 'GİRİŞ YAPILIYOR...' : (
                            <>
                                GİRİŞ YAP
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-10 pt-8 border-t border-slate-50 text-center flex flex-col gap-4">
                    <p className="text-slate-500 font-bold">Hesabınız yok mu?</p>
                    <Link href="/register" className="bg-amber-100 text-amber-700 p-4 rounded-2xl font-black hover:bg-amber-600 hover:text-white transition-all">HEMEN KAYIT OL</Link>
                </div>

                <div className="mt-8 flex items-center justify-center gap-2 text-slate-300 grayscale opacity-50">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest font-mono">256-bit Secure Connection</span>
                </div>
            </div>
        </div>
    );
}
