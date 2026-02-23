import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-gradient-to-br from-amber-900 to-orange-900 text-white py-12">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-1">
                        <Link href="/market" className="text-3xl font-black text-white flex items-center gap-3 mb-6">
                            <span className="bg-amber-600 p-2 rounded-xl">🌰</span>
                            biesbi<span className="text-amber-500">fındık</span>
                        </Link>
                        <p className="text-amber-100/70 text-sm leading-relaxed font-medium">
                            Kocaeli'nin bereketli topraklarından, sofranıza en taze ve doğal fındıkları ulaştırıyoruz. Doğa dostu üretim ve adil ticaret önceliğimizdir.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-6">Keşfet</h4>
                        <ul className="space-y-4">
                            <li><Link href="/market" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">Ana Sayfa</Link></li>
                            <li><Link href="/products" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">Tüm Ürünler</Link></li>
                            <li><Link href="/cart" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">Sepetim</Link></li>
                            <li><Link href="/wishlist" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">Favorilerim</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-6">Kurumsal</h4>
                        <ul className="space-y-4">
                            <li><Link href="/legal/kvkk" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">KVKK Metni</Link></li>
                            <li><Link href="/legal/mss" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">Satış Sözleşmesi</Link></li>
                            <li><Link href="/legal/privacy" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">Gizlilik Politikası</Link></li>
                            <li><Link href="/legal/returns" className="text-sm text-amber-100/80 hover:text-white transition-colors font-bold">İptal & İade</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-6">İletişim</h4>
                        <ul className="space-y-4 text-sm font-bold text-amber-100/80">
                            <li className="flex items-start gap-3">
                                <span className="text-amber-500">📍</span>
                                <span>Fındık Mahallesi, Çotanak Sokak No:41 Kocaeli / Türkiye</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="text-amber-500">📧</span>
                                <a href="mailto:destek@biesbi.com" className="hover:text-white transition-colors">destek@biesbi.com</a>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="text-amber-500">📱</span>
                                <a href="tel:+905551234567" className="hover:text-white transition-colors">+90 (555) 123 45 67</a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-amber-100/40 text-[10px] font-black uppercase tracking-widest text-center md:text-left">
                        <p>© 2026 BIESBIFINDIK LTD. ŞTİ. | VKN: 1234567890 | Mersis: 0123456789000001</p>
                        <p className="mt-1">Tüm Hakları Saklıdır.</p>
                        <p className="mt-2 text-[9px] hover:text-amber-500 transition-colors">
                            <Link href="/" target="_blank">Design & Code by biesbi</Link>
                        </p>
                    </div>
                    <div className="flex items-center gap-4 opacity-40 grayscale group-hover:grayscale-0 transition-all">
                        <img src="https://www.iyzico.com/assets/images/content/logo.svg" className="h-4" alt="Iyzico" />
                        <div className="w-px h-4 bg-white/20"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest">Mastercard & Visa</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
