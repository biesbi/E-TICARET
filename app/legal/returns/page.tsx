'use client';

export default function ReturnsPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-20">
            <h1 className="text-4xl font-black text-slate-900 mb-8 tracking-tighter uppercase">İade ve İptal Koşulları</h1>
            <div className="prose prose-slate max-w-none text-slate-600 space-y-6 font-medium">
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">1. İptal Koşulları</h2>
                <p>
                    Siparişiniz kargoya verilmeden önce dilediğiniz zaman iptal edebilirsiniz. İptal talebinizi müşteri hizmetlerimize
                    veya WhatsApp destek hattımız üzerinden iletebilirsiniz. Ücret iadeniz 3-5 iş günü içerisinde kartınıza yansıtılacaktır.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">2. İade Koşulları</h2>
                <p>
                    Teslim alınan ürünlerde bir hasar, bozulma veya yanlış ürün gönderimi durumunda, teslimat tarihinden itibaren
                    14 gün içerisinde iade talep edebilirsiniz. <strong>Dikkat:</strong> Gıda güvenliği nedeniyle ambalajı açılmış,
                    koruma bandı yırtılmış veya kullanılmış ürünlerin iadesi kabul edilmemektedir.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">3. İade Süreci</h2>
                <p>
                    İade etmek istediğiniz ürünleri orijinal faturası ve tüm aparatlarıyla birlikte anlaşmalı kargo firmamız üzerinden
                    karşı ödemeli olarak gönderebilirsiniz. Ürün tarafımıza ulaştıktan sonra kontrol edilecek ve iadeniz onaylanacaktır.
                </p>
            </div>
        </div>
    );
}
