
'use client';

import { useState } from 'react';
import {
    Sparkles,
    Image as ImageIcon,
    Zap,
    Download,
    Share2,
    Wand2,
    Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AIStudioPage() {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [style, setStyle] = useState('realistic');

    const handleGenerate = async () => {
        if (!prompt) return toast.error('Lütfen bir açıklama girin');

        setIsGenerating(true);
        try {
            // Şimdilik simülasyon - Gerçek API entegrasyonu buraya gelecek
            // Örn: await fetch('/api/admin/ai/generate', { ... })

            await new Promise(resolve => setTimeout(resolve, 3000)); // 3 sn bekleme efekti

            // Demo amaçlı rastgele bir doğa resmi
            setGeneratedImage(`https://source.unsplash.com/random/1024x1024/?${encodeURIComponent(prompt)},hazelnut,nature`);
            toast.success('Görsel başarıyla oluşturuldu!');
        } catch (e) {
            toast.error('Görsel oluşturulamadı.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                    <Sparkles className="w-10 h-10 text-purple-600" />
                    AI Kreatif Stüdyo
                </h1>
                <p className="text-slate-500 font-medium mt-1">Yapay zeka ile ürün görselleri, bannerlar ve sosyal medya içerikleri tasarlayın.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Controls */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Görsel Açıklaması (Prompt)</label>
                            <textarea
                                className="w-full h-40 bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all font-bold text-slate-700 resize-none"
                                placeholder="Örn: Kavrulmuş fındıklarla dolu rustik bir ahşap kase, sabah güneşi ışığı, profesyonel yemek fotoğrafçılığı..."
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sanat Tarzı</label>
                            <div className="grid grid-cols-2 gap-3">
                                {['Gerçekçi', 'Stüdyo', 'Minimal', 'Sinematik'].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setStyle(s.toLowerCase())}
                                        className={`py-3 rounded-xl font-black text-xs transition-all ${style === s.toLowerCase() ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            disabled={isGenerating}
                            onClick={handleGenerate}
                            className="w-full py-6 bg-slate-900 text-white rounded-[1.5rem] font-black text-sm hover:bg-black transition-all shadow-2xl shadow-purple-900/20 uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {isGenerating ? (
                                <><Loader2 className="w-5 h-5 animate-spin" /> OLUŞTURULUYOR...</>
                            ) : (
                                <><Wand2 className="w-5 h-5" /> GÖRSEL ÜRET</>
                            )}
                        </button>
                    </div>

                    <div className="bg-purple-50 p-8 rounded-[2.5rem] border border-purple-100">
                        <div className="flex items-center gap-3 mb-4">
                            <Zap className="w-6 h-6 text-purple-600" />
                            <h4 className="font-black text-purple-900">Pro İpucu</h4>
                        </div>
                        <p className="text-purple-800/70 text-xs font-bold leading-relaxed">
                            Daha iyi sonuçlar için ışıklandırma ("sinematik aydınlatma"), açı ("yukarıdan görünüm") ve detay seviyesi ("4k, ultra detaylı") belirten kelimeler kullanın.
                        </p>
                    </div>
                </div>

                {/* Preview */}
                <div className="lg:col-span-2">
                    <div className="bg-slate-900 rounded-[3rem] p-2 h-[600px] relative overflow-hidden shadow-2xl flex flex-col">
                        <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
                            <Sparkles className="w-96 h-96 text-white" />
                        </div>

                        <div className="flex-1 m-2 bg-slate-800/50 rounded-[2.5rem] border border-white/5 relative overflow-hidden flex items-center justify-center group">
                            {generatedImage ? (
                                <>
                                    <img src={generatedImage} className="w-full h-full object-cover" alt="Generated AI Art" />
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4 backdrop-blur-sm">
                                        <button className="p-4 bg-white rounded-full hover:scale-110 transition-transform shadow-xl">
                                            <Download className="w-6 h-6 text-slate-900" />
                                        </button>
                                        <button className="p-4 bg-white rounded-full hover:scale-110 transition-transform shadow-xl">
                                            <Share2 className="w-6 h-6 text-slate-900" />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center space-y-4">
                                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                                        <ImageIcon className="w-10 h-10 text-slate-600" />
                                    </div>
                                    <p className="text-slate-500 font-bold text-sm">Önizleme alanı</p>
                                    <p className="text-slate-600 text-xs">Oluşturulan görseller burada görünecektir.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
