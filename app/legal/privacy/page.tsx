'use client';

export default function PrivacyPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-20">
            <h1 className="text-4xl font-black text-slate-900 mb-8 tracking-tighter uppercase">Gizlilik Politikası</h1>
            <div className="prose prose-slate max-w-none text-slate-600 space-y-6 font-medium">
                <p>
                    <strong>biesbifındık</strong> olarak, kullanıcılarımızın gizliliğini korumak bizim en önemli önceliğimizdir.
                    Bu gizlilik politikası, sitemizi ziyaret ettiğinizde veya alışveriş yaptığınızda bilgilerinizin nasıl
                    toplandığını, kullanıldığını ve korunduğunu açıklamaktadır.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">1. Bilgi Toplama</h2>
                <p>
                    Sipariş oluşturduğunuzda adınız, e-posta adresiniz, teslimat adresiniz ve telefon numaranız gibi gerekli bilgiler
                    işlemin tamamlanması için toplanır. Ödeme bilgileriniz (kredi kartı no vb.) tarafımızca saklanmaz, doğrudan
                    PCI-DSS uyumlu ödeme altyapısı (Iyzico) üzerinden işlenir.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">2. Çerezler (Cookies)</h2>
                <p>
                    Sitemiz, size daha iyi bir kullanıcı deneyimi sunmak, sepetinizi hatırlamak ve site trafiğini analiz etmek için
                    çerezleri kullanmaktadır. Tarayıcı ayarlarınızdan çerezleri dilediğiniz zaman devre dışı bırakabilirsiniz.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">3. Güvenlik</h2>
                <p>
                    Kişisel bilgilerinizin güvenliğini sağlamak için endüstri standardı olan SSL şifreleme ve diğer teknik güvenlik
                    önlemleri kullanılmaktadır. Bilgileriniz asla üçüncü taraflarla reklam amaçlı paylaşılmaz.
                </p>
            </div>
        </div>
    );
}
