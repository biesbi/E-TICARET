'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight, Sparkles } from 'lucide-react';

interface Banner {
    id: string;
    title: string;
    subtitle: string;
    image: string;
    video?: string;
    buttonText: string;
    buttonLink: string;
}

interface HomeSliderProps {
    banners: Banner[];
}

export default function HomeSlider({ banners }: HomeSliderProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (banners.length <= 1) return;

        const timer = setInterval(() => {
            handleNext();
        }, 7000);

        return () => clearInterval(timer);
    }, [banners.length]);

    const handleNext = () => {
        if (isAnimating) return;
        setIsAnimating(true);
        setCurrentIndex((prev) => (prev + 1) % banners.length);
        setTimeout(() => setIsAnimating(false), 1000);
    };

    const handlePrev = () => {
        if (isAnimating) return;
        setIsAnimating(true);
        setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
        setTimeout(() => setIsAnimating(false), 1000);
    };

    if (!banners || banners.length === 0) return null;

    return (
        <section className="relative h-[85vh] min-h-[600px] w-full overflow-hidden bg-slate-950 group">
            {banners.map((banner, index) => (
                <div
                    key={banner.id}
                    className={`absolute inset-0 transition-all duration-[1500ms] ease-[cubic-bezier(0.7,0,0.3,1)] ${index === currentIndex ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-110 z-0'
                        }`}
                >
                    {/* Background Visual with Ken Burns Effect */}
                    <div className="absolute inset-0 z-0">
                        <div className={`absolute inset-0 transition-transform duration-[10000ms] ease-linear ${index === currentIndex ? 'scale-110' : 'scale-100'}`}>
                            {banner.video ? (
                                <video
                                    src={banner.video}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <img
                                    src={banner.image}
                                    alt={banner.title}
                                    className="h-full w-full object-cover"
                                />
                            )}
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/40 to-transparent z-10" />
                    </div>

                    {/* Content */}
                    <div className="absolute inset-0 z-20 container mx-auto px-6 md:px-12 flex flex-col justify-center">
                        <div className={`max-w-3xl transition-all duration-1000 delay-300 ${index === currentIndex ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
                            <div className="inline-flex items-center gap-2 bg-amber-500/10 backdrop-blur-md border border-amber-500/20 px-4 py-2 rounded-2xl mb-8">
                                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500">2025 Hasatı Şimdi Satışta</span>
                            </div>

                            <h2 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9]">
                                {banner.title.split(' ').map((word, i) => (
                                    <span key={i} className="inline-block mr-4">
                                        {word === 'fındık' ? <span className="text-amber-500 italic font-serif lowercase">fındık.</span> : word}
                                    </span>
                                ))}
                            </h2>

                            <p className="text-lg md:text-xl text-slate-300 mb-12 max-w-xl font-medium leading-relaxed">
                                {banner.subtitle}
                            </p>

                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <Link
                                    href={banner.buttonLink}
                                    className="group relative bg-white text-slate-900 px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-white transition-all shadow-2xl overflow-hidden shimmer"
                                >
                                    <span className="relative z-10 flex items-center gap-3">
                                        {banner.buttonText}
                                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </span>
                                </Link>

                                <Link
                                    href="/products"
                                    className="text-white font-black text-[10px] uppercase tracking-[0.3em] hover:text-amber-500 transition-colors border-b-2 border-white/10 hover:border-amber-500/50 pb-2"
                                >
                                    Koleksiyonu İncele
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {/* Navigation Controls */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 container mx-auto px-6 md:px-12 flex items-center justify-between pointer-events-none">
                <div className="flex gap-4 pointer-events-auto">
                    {banners.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => {
                                if (isAnimating) return;
                                setIsAnimating(true);
                                setCurrentIndex(index);
                                setTimeout(() => setIsAnimating(false), 1000);
                            }}
                            className={`h-1.5 rounded-full transition-all duration-700 ${index === currentIndex ? 'w-16 bg-amber-500' : 'w-4 bg-white/20 hover:bg-white/40'
                                }`}
                        />
                    ))}
                </div>

                <div className="hidden md:flex gap-3 pointer-events-auto">
                    <button
                        onClick={handlePrev}
                        className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-white/10 hover:border-white/20 transition-all group"
                    >
                        <ChevronRight className="w-6 h-6 rotate-180 group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <button
                        onClick={handleNext}
                        className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-white/10 hover:border-white/20 transition-all group"
                    >
                        <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>

            {/* Cinematic Progress Bar */}
            <div className="absolute bottom-0 left-0 h-1 bg-amber-500/30 z-40 transition-all duration-[7000ms] linear" style={{ width: `${((currentIndex + 1) / banners.length) * 100}%` }} />
        </section>
    );
}
