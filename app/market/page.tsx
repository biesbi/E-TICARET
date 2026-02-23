
import { getDB } from '@/lib/persistence';
import ProductList from "@/components/ProductList";
import HomeSlider from "@/components/HomeSlider";
import ReviewSection from "@/components/ReviewSection";
import { Truck, ShieldCheck, Leaf, Heart, Sparkles, TrendingUp, Award, Zap, ArrowRight, Star } from 'lucide-react';
import Link from 'next/link';
import { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default function Home() {
    const db = getDB();
    const products = db.products || [];
    const banners = db.banners || [];
    const settings = db.settings || { siteName: 'biesbifındık' };

    const features = [
        {
            icon: <Truck className="w-10 h-10" />,
            title: "Hızlı Teslimat",
            desc: "Başiskele depomuzdan Türkiye'nin her yerine 24/48 saat içinde kargo çıkışı.",
            accent: "from-amber-500/10 to-transparent"
        },
        {
            icon: <ShieldCheck className="w-10 h-10" />,
            title: "Güvenli Ödeme",
            desc: "Iyzico ve 256-bit SSL ile ödemeleriniz her an güvence altında.",
            accent: "from-blue-500/10 to-transparent"
        },
        {
            icon: <Leaf className="w-10 h-10" />,
            title: "Doğal Tarım",
            desc: "İyi tarım uygulamalarıyla yetiştirilen, pestisit içermeyen %100 doğal lezzet.",
            accent: "from-emerald-500/10 to-transparent"
        },
        {
            icon: <Heart className="w-10 h-10" />,
            title: "Koşulsuz İade",
            desc: "Ürünlerimizi beğenmezseniz 14 gün içinde koşulsuz iade garantisi.",
            accent: "from-rose-500/10 to-transparent"
        },
    ];

    return (
        <main className="pb-20">
            {/* Hero Section */}
            <section className="relative h-[85vh] md:h-screen w-full mb-24 overflow-hidden">
                <HomeSlider banners={banners} />
            </section>

            {/* Stats Section */}
            <section className="container mx-auto px-6 mb-32 -mt-40 relative z-30">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                        { label: 'Hasat Yılı', val: '2025', icon: <TrendingUp className="w-5 h-5" /> },
                        { label: 'Özenli Bahçe', val: '5+', icon: <Leaf className="w-5 h-5" /> },
                        { label: 'Doğal İçerik', val: '%100', icon: <Sparkles className="w-5 h-5" /> },
                        { label: 'Üretim Modeli', val: 'Butik', icon: <Award className="w-5 h-5" /> },
                    ].map((stat, i) => (
                        <div key={i} className="glass p-10 rounded-[2.5rem] text-center group hover:bg-slate-900 transition-all duration-700 hover:-translate-y-2 hover:shadow-2xl shadow-slate-900/10">
                            <div className="text-amber-600 mb-4 flex justify-center group-hover:scale-125 transition-transform duration-500">{stat.icon}</div>
                            <div className="text-4xl font-black text-slate-900 group-hover:text-white transition-colors tracking-tighter">{stat.val}</div>
                            <div className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mt-2">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Products Section */}
            <section id="products" className="container mx-auto px-6 mb-40">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 bg-slate-950 text-white px-5 py-2 rounded-2xl mb-6 shadow-xl shadow-slate-950/20">
                            <Zap className="w-4 h-4 text-amber-500 animate-pulse fill-amber-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Haftanın Seçkisi</span>
                        </div>
                        <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none mb-6">
                            Boutique <br />
                            <span className="text-amber-600 italic font-serif lowercase">collection.</span>
                        </h2>
                        <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-lg">
                            Bahçeden pakete, her aşamada tam kontrol ve şeffaflık ile üretilen Başiskele hasatı.
                        </p>
                    </div>
                    <Link href="/products" className="group flex items-center gap-4 text-slate-900 font-black text-xs uppercase tracking-widest hover:text-amber-600 transition-all">
                        TÜMÜNÜ KEŞFET
                        <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-all shadow-lg">
                            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </div>
                    </Link>
                </div>

                <ProductList initialProducts={(products.filter((p: Product) => p.featured).length > 0 ? products.filter((p: Product) => p.featured) : products).slice(0, 8)} />
            </section>

            {/* Trust & Features */}
            <section className="container mx-auto px-6 mb-40">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {features.map((f, i) => (
                        <div key={i} className="group relative">
                            <div className={`absolute -inset-4 bg-gradient-to-br ${f.accent} rounded-[3rem] opacity-0 group-hover:opacity-100 transition-all duration-700 blur-2xl`} />
                            <div className="relative p-10 rounded-[2.5rem] bg-white border border-slate-50 shadow-sm group-hover:shadow-2xl transition-all duration-500 h-full overflow-hidden">
                                <div className="text-slate-900 mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                                    {f.icon}
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">{f.title}</h3>
                                <p className="text-slate-400 text-sm font-medium leading-loose">{f.desc}</p>
                                <div className="mt-8 pt-8 border-t border-slate-50 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Daha Fazla Bilgi</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Lifestyle / Story Section */}
            <section className="container mx-auto px-6 mb-40">
                <div className="bg-slate-950 rounded-[4rem] overflow-hidden relative min-h-[600px] flex items-center p-12 md:p-24 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
                    <div className="absolute inset-0 z-0 opacity-40">
                        <img
                            src="https://images.unsplash.com/photo-1471943311424-6469601f2713?q=80&w=2000&auto=format&fit=crop"
                            className="w-full h-full object-cover"
                            alt="Natural Hazelnut Story"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/50 to-transparent" />
                    </div>
                    <div className="relative z-10 max-w-2xl">
                        <div className="flex items-center gap-2 mb-8 scale-90 origin-left">
                            {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />)}
                            <span className="text-white/40 font-black text-[10px] uppercase tracking-widest ml-2">Geleneksel Başiskele Lezzeti</span>
                        </div>
                        <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-tight mb-8">
                            Toprağın <span className="text-amber-500 italic font-serif lowercase">ruhunu</span> hissedin.
                        </h2>
                        <p className="text-slate-300 text-xl font-medium leading-loose mb-12">
                            Biesbi fındıkları sadece bir atıştırmalık değil, Kocaeli'nin bereketli topraklarının ve nesiller boyu devam eden tutkumuzun bir simgesidir.
                        </p>
                        <Link
                            href="/about"
                            className="inline-flex items-center gap-4 bg-amber-500 text-slate-900 px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-white transition-all shadow-2xl hover:shadow-amber-500/20"
                        >
                            HİKAYEMİZİ OKUYUN
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Reviews */}
            <section className="container mx-auto px-6 mb-40">
                <ReviewSection productId="general" />
            </section>

            {/* Premium CTA */}
            <section className="bg-slate-950 py-40 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500 rounded-full blur-[150px] animate-pulse"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[150px] animate-pulse text-indigo-500 delay-1000"></div>
                </div>
                <div className="container mx-auto px-6 relative z-10 text-center">
                    <h2 className="text-6xl md:text-8xl font-black text-white mb-12 tracking-tighter leading-none">
                        Doğal Lezzeti <br />
                        <span className="italic font-serif text-amber-500 lowercase">keşfedin.</span>
                    </h2>
                    <p className="text-slate-400 max-w-xl mx-auto mb-16 text-xl font-medium leading-relaxed">Başiskele fındığının en saf halini bugün keşfedin, kapınıza kadar en taze haliyle gelsin.</p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <Link
                            href="/products"
                            className="bg-white text-slate-900 px-14 py-6 rounded-3xl font-black text-xs uppercase tracking-[0.3em] shadow-[0_25px_50px_-12px_rgba(255,255,255,0.2)] hover:bg-amber-500 hover:text-white transition-all hover:scale-105 active:scale-95 shimmer"
                        >
                            HEMEN ALIŞVERİŞE BAŞLA
                        </Link>
                        <Link
                            href="/about"
                            className="bg-white/5 backdrop-blur-md border border-white/10 text-white px-14 py-6 rounded-3xl font-black text-xs uppercase tracking-[0.3em] hover:bg-white/10 transition-all"
                        >
                            BİLGİ ALIN
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
