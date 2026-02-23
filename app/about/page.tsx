'use client';

import { ArrowRight, Leaf, ShieldCheck, Heart, Star, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
    return (
        <main className="pb-20">
            {/* Hero Section */}
            <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=2000&auto=format&fit=crop"
                        className="w-full h-full object-cover"
                        alt="Hazelnut Forest"
                    />
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]" />
                </div>

                <div className="relative z-10 text-center px-6">
                    <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter uppercase mb-6 animate-in fade-in slide-in-from-bottom-10 duration-1000">
                        Hikayemiz
                    </h1>
                    <p className="text-amber-500 font-serif italic text-2xl lowercase animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                        topraktan sofranıza, bir tutku yolculuğu.
                    </p>
                </div>
            </section>

            {/* Our Roots */}
            <section className="container mx-auto px-6 py-32">
                <div className="grid lg:grid-cols-2 gap-20 items-center">
                    <div className="relative">
                        <div className="aspect-[4/5] rounded-[4rem] overflow-hidden shadow-2xl relative z-10">
                            <img
                                src="https://images.unsplash.com/photo-1607611413812-70b503080e72?q=80&w=1500&auto=format&fit=crop"
                                className="w-full h-full object-cover"
                                alt="Hazelnut Branch"
                            />
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-amber-500 rounded-[3rem] -z-0 hidden md:block" />
                        <div className="absolute -top-10 -left-10 w-40 h-40 bg-slate-900 rounded-full -z-0 opacity-20 blur-3xl" />
                    </div>

                    <div className="space-y-10">
                        <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 px-5 py-2 rounded-2xl">
                            <MapPin className="w-4 h-4 text-amber-600" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Başiskele, Kocaeli</span>
                        </div>

                        <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-tight">
                            Geleneksel Miras, <br />
                            <span className="text-amber-600">Modern Vizyon.</span>
                        </h2>

                        <p className="text-xl text-slate-500 leading-relaxed font-medium">
                            Başiskele'nin bereketli topraklarında, nesiller boyu devam eden fındık yetiştiriciliği geleneğimizi, Biesbi markasıyla teknoloji ve şeffaflıkla birleştirdik. Her bir fındık tanesinde, doğanın saflığını ve bizim bu topraklara olan bağlılığımızı hissedeceksiniz.
                        </p>

                        <div className="grid sm:grid-cols-2 gap-8 pt-6">
                            {[
                                { icon: <Leaf />, title: "%100 Doğal", desc: "Hiçbir koruyucu veya katkı maddesi içermez." },
                                { icon: <ShieldCheck />, title: "Tam Şeffaflık", desc: "Topraktan pakete her adım izlenebilir." }
                            ].map((item, i) => (
                                <div key={i} className="space-y-4">
                                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shadow-sm">
                                        {item.icon}
                                    </div>
                                    <h4 className="text-lg font-black text-slate-900">{item.title}</h4>
                                    <p className="text-sm text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="bg-slate-50 py-32 overflow-hidden">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto mb-20">
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-6">Değerlerimiz</h2>
                        <p className="text-slate-400 text-lg font-medium">Üretimimizin her aşamasında sadık kaldığımız temel prensiplerimiz.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-12">
                        {[
                            {
                                title: "Sürdürülebilirlik",
                                desc: "Gelecek nesillere daha temiz bir dünya bırakmak için iyi tarım uygulamalarını benimsiyoruz.",
                                color: "emerald"
                            },
                            {
                                title: "Kalite Tutkusu",
                                desc: "Sadece en iyi hasadı seçiyor, sofranıza ulaştırana kadar kaliteden ödün vermiyoruz.",
                                color: "amber"
                            },
                            {
                                title: "Müşteri Mutluluğu",
                                desc: "Sizin memnuniyetiniz bizim en büyük motivasyon kaynağımızdır.",
                                color: "rose"
                            },
                        ].map((v, i) => (
                            <div key={i} className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-xl group hover:-translate-y-2 transition-all duration-500">
                                <div className={`w-14 h-14 bg-${v.color}-50 rounded-2xl flex items-center justify-center text-${v.color}-600 mb-8`}>
                                    {i === 0 ? <Leaf /> : i === 1 ? <Star /> : <Heart />}
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-4">{v.title}</h3>
                                <p className="text-slate-500 font-medium leading-relaxed">{v.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="container mx-auto px-6 pt-32">
                <div className="bg-slate-950 rounded-[4rem] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 blur-3xl pointer-events-none">
                        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-amber-500 rounded-full" />
                    </div>

                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight mb-8">
                            Gerçek Fındık Lezzetini <br />
                            <span className="text-amber-500 italic font-serif lowercase">Bugün Deneyin.</span>
                        </h2>
                        <Link
                            href="/products"
                            className="inline-flex items-center gap-4 bg-white text-slate-900 px-12 py-6 rounded-3xl font-black uppercase tracking-[0.2em] text-xs hover:bg-amber-500 hover:text-white transition-all shadow-2xl"
                        >
                            ALIŞVERİŞE BAŞLA
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
