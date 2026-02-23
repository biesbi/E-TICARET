'use client';

export default function MSSPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-20">
            <h1 className="text-4xl font-black text-slate-900 mb-8 tracking-tighter uppercase">Mesafeli Satış Sözleşmesi</h1>
            <div className="prose prose-slate max-w-none text-slate-600 space-y-6 font-medium">
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">1. Taraflar</h2>
                <p>
                    İşbu Sözleşme, bir tarafta <strong>biesbifındık</strong> (Satıcı) ile diğer tarafta [Müşteri Adı] (Alıcı) arasında,
                    aşağıda belirtilen hüküm ve şartlar çerçevesinde akdedilmiştir.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">2. Konu</h2>
                <p>
                    İşbu Sözleşme'nin konusu, Alıcı'nın Satıcı'ya ait internet sitesi üzerinden elektronik ortamda siparişini verdiği,
                    nitelikleri ve satış fiyatı belirtilen ürünün satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin
                    Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri uyarınca tarafların hak ve yükümlülüklerinin saptanmasıdır.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">3. Teslimat</h2>
                <p>
                    Ürün, Alıcı'nın belirttiği adrese, ödeme onayından itibaren en geç 30 gün içerisinde kargo yoluyla teslim edilir.
                    Kargo ücreti, aksi belirtilmedikçe Alıcı tarafından ödenir.
                </p>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">4. Cayma Hakkı</h2>
                <p>
                    Alıcı; ürünün kendisine veya gösterdiği adresteki kişi/kuruluşa tesliminden itibaren 14 (on dört) gün içerisinde,
                    herhangi bir gerekçe göstermeksizin cayma hakkını kullanabilir. Ancak gıda ürünlerinde ambalajın açılmamış olması şarttır.
                </p>
            </div>
        </div>
    );
}
