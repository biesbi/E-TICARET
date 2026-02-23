
'use client';

import { useState, useEffect } from 'react';
import { Star, User, Send, MessageSquare } from 'lucide-react';
import { Review } from '@/lib/types';
import { toast } from 'react-hot-toast';

interface ReviewSectionProps {
    productId: string;
}

export default function ReviewSection({ productId }: ReviewSectionProps) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [newReview, setNewReview] = useState({ userName: '', userEmail: '', rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);

    const loadReviews = async () => {
        try {
            const res = await fetch(`/api/reviews?productId=${productId}`);
            const data = await res.json();
            setReviews(data.reviews || []);
        } catch (e) {
            console.error('Reviews load error:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReviews();
    }, [productId]);

    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newReview.userName || !newReview.comment) {
            toast.error('Lütfen adınızı ve yorumunuzu girin');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId,
                    ...newReview
                })
            });

            if (res.ok) {
                toast.success('Yorumunuz için teşekkür ederiz!');
                setNewReview({ userName: '', userEmail: '', rating: 5, comment: '' });
                loadReviews();
            }
        } catch (e) {
            toast.error('Yorum gönderilemedi');
        } finally {
            setSubmitting(false);
        }
    };

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    return (
        <div className="mt-16 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <MessageSquare size={120} />
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 relative z-10">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">MÜŞTERİ YORUMLARI</h2>
                    <div className="flex items-center gap-3 mt-2">
                        <div className="flex text-amber-500">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-5 h-5 ${i < Math.round(Number(averageRating)) ? 'fill-current' : ''}`} />
                            ))}
                        </div>
                        <span className="text-slate-400 font-bold text-sm uppercase tracking-widest">
                            {reviews.length} Değerlendirme | Ortalama {averageRating}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Review Form */}
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                    <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tighter">Deneyiminizi Paylaşın</h3>
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Adınız Soyadınız</label>
                            <input
                                type="text"
                                value={newReview.userName}
                                onChange={(e) => setNewReview({ ...newReview, userName: e.target.value })}
                                className="w-full bg-white border border-slate-200 p-4 rounded-2xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all text-sm"
                                placeholder="Ercan Bey"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Puanınız</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setNewReview({ ...newReview, rating: star })}
                                        className={`transition-transform hover:scale-110 ${newReview.rating >= star ? 'text-amber-500' : 'text-slate-300'}`}
                                    >
                                        <Star className={`w-8 h-8 ${newReview.rating >= star ? 'fill-current' : ''}`} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Yorumunuz</label>
                            <textarea
                                value={newReview.comment}
                                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                className="w-full bg-white border border-slate-200 p-4 rounded-2xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all text-sm min-h-[120px]"
                                placeholder="Ürün kalitesi, paketleme ve teslimat süreci hakkında ne düşünüyorsunuz?"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-slate-900 text-white font-black py-5 rounded-3xl mt-4 hover:bg-black transition-all shadow-2xl shadow-slate-900/30 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                            <Send className="w-4 h-4" />
                            {submitting ? 'GÖNDERİLİYOR...' : 'YORUMU GÖNDER'}
                        </button>
                    </form>
                </div>

                {/* Reviews List */}
                <div className="space-y-6">
                    {loading ? (
                        <div className="text-center py-10 font-bold text-slate-300 animate-pulse">YORUMLAR YÜKLENİYOR...</div>
                    ) : reviews.length === 0 ? (
                        <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] p-12 text-center">
                            <Star className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Henüz yorum yapılmamış.</p>
                            <p className="text-slate-300 text-xs mt-1">İlk yorumu siz yapmak ister misiniz?</p>
                        </div>
                    ) : (
                        <div className="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar space-y-4">
                            {reviews.map((review) => (
                                <div key={review.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                                                <User className="w-5 h-5 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-800 text-sm leading-none">{review.userName}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                                                    {new Date(review.createdAt).toLocaleDateString('tr-TR')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex text-amber-500">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : ''}`} />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-slate-600 text-sm font-medium leading-relaxed italic">
                                        "{review.comment}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}</style>
        </div>
    );
}
