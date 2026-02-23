'use client';

import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function WhatsAppButton() {
    const pathname = usePathname();
    const phoneNumber = '+905551234567'; // Gerçek numara ile değiştirilebilir
    const message = encodeURIComponent('Merhaba, bir konu hakkında bilgi almak istiyorum.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

    if (pathname === '/') return null;

    return (
        <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-8 right-8 z-[60] bg-emerald-500 text-white p-4 rounded-full shadow-2xl hover:bg-emerald-600 transition-all hover:scale-110 group active:scale-95 flex items-center gap-3"
            title="WhatsApp Destek"
        >
            <div className="hidden group-hover:block transition-all animate-in fade-in slide-in-from-right-4">
                <span className="text-xs font-black uppercase tracking-widest whitespace-nowrap">WhatsApp Destek</span>
            </div>
            <MessageCircle className="w-8 h-8 fill-current" />

            <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></div>
        </a>
    );
}
