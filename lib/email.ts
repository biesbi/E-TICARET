import nodemailer from 'nodemailer';

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'your-email@gmail.com',
    pass: process.env.SMTP_PASS || 'your-app-password',
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Helper to check if credentials are valid
const hasValidCredentials = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  return user && user !== 'noreply@biesbi.com' && pass && pass !== 'your-app-password-here';
};

export const sendEmail = async ({ to, subject, html }: EmailOptions): Promise<void> => {
  if (!hasValidCredentials()) {
    console.warn('⚠️ EMAIL UYARISI: SMTP bilgileri .env.local dosyasında doldurulmamış! Emailler gönderilmeyecek.');
    console.info('Lütfen SMTP_USER ve SMTP_PASS değerlerini gerçek bilgilerinizle güncelleyin.');
    // Geliştirme aşamasında hata fırlatıp süreci bozmamak için sadece logluyoruz
    return;
  }

  try {
    const fromEmail = process.env.SMTP_USER;
    await transporter.sendMail({
      from: `"biesbifındık" <${fromEmail}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email başarıyla gönderildi: ${to}`);
  } catch (error) {
    console.error('❌ Email gönderme hatası:', error);
    throw error;
  }
};

// Sipariş onay emaili
export const sendOrderConfirmationEmail = async (
  customerEmail: string,
  orderId: string,
  orderDetails: any
) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #d4a574 0%, #8b5a3c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .order-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .product-item { border-bottom: 1px solid #eee; padding: 10px 0; }
        .total { font-size: 24px; font-weight: bold; color: #d4a574; margin-top: 20px; }
        .button { display: inline-block; background: #d4a574; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌰 Siparişiniz Alındı!</h1>
        </div>
        <div class="content">
          <p>Merhaba,</p>
          <p>Siparişiniz başarıyla alındı. Teşekkür ederiz!</p>
          
          <div class="order-info">
            <h2>Sipariş Detayları</h2>
            <p><strong>Sipariş No:</strong> ${orderId}</p>
            <p><strong>Durum:</strong> Hazırlanıyor</p>
            
            <h3>Ürünler:</h3>
            ${orderDetails.items.map((item: any) => `
              <div class="product-item">
                <strong>${item.product.name}</strong><br>
                ${item.quantity} × ${item.product.price} ₺ = ${item.quantity * item.product.price} ₺
              </div>
            `).join('')}
            
            <p class="total">Toplam: ${orderDetails.total} ₺</p>
          </div>
          
          <p><strong>Teslimat Adresi:</strong><br>
          ${orderDetails.customerName}<br>
          ${orderDetails.address}<br>
          ${orderDetails.city}</p>
          
          <p>Siparişiniz özenle hazırlanıp 2-3 iş günü içerisinde kargoya verilecektir.</p>
          
          <p>Herhangi bir sorunuz olursa bizimle iletişime geçebilirsiniz.</p>
          
          <p>Sevgiler,<br>biesbifındık Ekibi</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: customerEmail,
    subject: `Sipariş Onayı - ${orderId}`,
    html,
  });
};

// Admin'e yeni sipariş bildirimi
export const sendNewOrderNotificationToAdmin = async (orderId: string, orderDetails: any) => {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@biesbi.com';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 Yeni Sipariş Alındı!</h1>
        </div>
        <div class="content">
          <div class="alert">
            <strong>Sipariş No:</strong> ${orderId}<br>
            <strong>Müşteri:</strong> ${orderDetails.customerName}<br>
            <strong>Telefon:</strong> ${orderDetails.customerPhone}<br>
            <strong>Toplam:</strong> ${orderDetails.total} ₺
          </div>
          <p>Detaylar için admin paneline giriş yapın.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: adminEmail,
    subject: `🔔 Yeni Sipariş: ${orderId}`,
    html,
  });
};

// Sipariş durum güncelleme emaili
export const sendOrderStatusUpdateEmail = async (
  customerEmail: string,
  orderId: string,
  newStatus: string,
  trackingNumber?: string,
  shippingCarrier?: string
) => {
  const statusTexts: Record<string, string> = {
    PENDING_PAYMENT: 'Ödeme Bekliyor',
    PAID: 'Hazırlanıyor',
    SHIPPED: 'Kargoya Verildi',
    DELIVERED: 'Teslim Edildi',
    CANCELLED: 'İptal Edildi',
    pending: 'Bekliyor',
    processing: 'Hazırlanıyor',
    shipped: 'Kargoya Verildi',
    delivered: 'Teslim Edildi',
  };

  const statusEmojis: Record<string, string> = {
    PENDING_PAYMENT: '⏳',
    PAID: '📦',
    SHIPPED: '🚚',
    DELIVERED: '✅',
    CANCELLED: '❌',
    pending: '⏳',
    processing: '📦',
    shipped: '🚚',
    delivered: '✅',
  };

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #d4a574 0%, #8b5a3c 100%); color: white; padding: 30px; text-align: center; }
        .content { background: #f9f9f9; padding: 30px; }
        .status-badge { background: #10b981; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; font-size: 18px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${statusEmojis[newStatus]} Sipariş Durumu Güncellendi</h1>
        </div>
        <div class="content">
          <p>Merhaba,</p>
          <p>Sipariş numaranız <strong>${orderId}</strong> olan siparişinizin durumu güncellendi.</p>
          
          <p><span class="status-badge">${statusTexts[newStatus]}</span></p>
          
          ${shippingCarrier ? `<p><strong>Kargo Firması:</strong> ${shippingCarrier}</p>` : ''}
          ${trackingNumber ? `<p><strong>Kargo Takip No:</strong> ${trackingNumber}</p>` : ''}
          
          ${newStatus === 'SHIPPED' || newStatus === 'shipped' ? '<p>Siparişiniz kargoya verildi! Yakında elinizde olacak.</p>' : ''}
          ${newStatus === 'DELIVERED' || newStatus === 'delivered' ? '<p>Siparişiniz teslim edildi! Afiyet olsun! 🌰</p>' : ''}
          
          <p>Sevgiler,<br>biesbifındık Ekibi</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: customerEmail,
    subject: `Sipariş Durumu: ${statusTexts[newStatus]} - ${orderId}`,
    html,
  });
};
