
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
    Lock,
    Mail,
    ArrowRight,
    Globe,
    ShieldCheck,
    Eye,
    EyeOff
} from 'lucide-react';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('admin_logged_in', 'true');
                localStorage.setItem('user', JSON.stringify(data.user));
                toast.success('Giriş başarılı! Yönlendiriliyorsunuz...');
                // window.location.href kullanımı daha garanti bir yönlendirme sağlar
                setTimeout(() => {
                    window.location.href = '/admin/dashboard';
                }, 800);
            } else {
                toast.error(data.error || 'Giriş bilgileri hatalı');
            }
        } catch (error) {
            toast.error('Sunucuya bağlanılamadı');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row relative overflow-hidden font-sans">

            {/* Ambient Background Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>

            {/* Left Side: Branding/Visual */}
            <div className="hidden md:flex flex-1 flex-col justify-center px-12 lg:px-24 bg-slate-900 border-r border-slate-800 relative z-10">
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center shadow-xl shadow-amber-500/20">
                        <Globe className="w-7 h-7 text-slate-900" />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tighter">HazelAdmin</h1>
                </div>

                <h2 className="text-5xl font-black text-white tracking-tight leading-none mb-6">
                    Mağazanızı <span className="text-amber-500">Zirveye</span> Taşıyın.
                </h2>
                <p className="text-slate-400 text-lg max-w-md leading-relaxed mb-12">
                    Profesyonel yönetim araçları, anlık veriler ve kullanıcı dostu arayüz ile e-ticaret sitenizi kontrol edin.
                </p>

                <div className="space-y-6">
                    <div className="flex items-center gap-4 group">
                        <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center group-hover:bg-amber-500 transition-colors duration-500">
                            <ShieldCheck className="w-5 h-5 text-slate-400 group-hover:text-slate-900" />
                        </div>
                        <span className="text-slate-300 font-medium">Uçtan uca şifrelenmiş güvenlik</span>
                    </div>
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative z-10 bg-slate-950">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center md:hidden mb-8">
                        <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                            <Globe className="w-9 h-9 text-slate-900" />
                        </div>
                        <h1 className="text-2xl font-black text-white">HazelAdmin</h1>
                    </div>

                    <div>
                        <h3 className="text-3xl font-black text-white tracking-tight text-center md:text-left">Yönetici Girişi</h3>
                        <p className="text-slate-500 mt-2 text-center md:text-left">Devam etmek için yetkili bilgilerinizi kullanın.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">E-Posta Adresi</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-amber-500 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-900/50 border border-slate-800 pl-12 pr-4 py-4 rounded-2xl text-white outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium"
                                    placeholder="admin@biesbi.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 flex justify-between">
                                Şifre
                                <span className="text-amber-500 hover:text-amber-400 cursor-pointer pointer-events-none opacity-50">Şifremi Unuttum?</span>
                            </label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-amber-500 transition-colors" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-900/50 border border-slate-800 pl-12 pr-12 py-4 rounded-2xl text-white outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-5 rounded-2xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-4 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    Sisteme Giriş Yap
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="pt-8 text-center">
                        <p className="text-slate-600 text-sm">
                            Giriş yaparak <span className="text-slate-400 underline cursor-pointer">Kullanım Koşullarını</span> kabul etmiş sayılırsınız.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
