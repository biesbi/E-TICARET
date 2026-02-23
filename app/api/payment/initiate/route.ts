import { NextResponse } from 'next/server';
import { initiatePayment, PaymentRequest } from '@/lib/payments/iyzico';
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rateLimit';

export async function POST(request: Request) {
    // Strict rate limiting for payment
    const rateLimitResult = rateLimitMiddleware(request, rateLimitConfigs.strict);
    if (!rateLimitResult.allowed) {
        return NextResponse.json(
            { error: 'Çok fazla ödeme isteği. Lütfen bekleyin.' },
            { status: 429, headers: rateLimitResult.headers }
        );
    }

    try {
        const paymentData: PaymentRequest = await request.json();

        // Validate required fields
        if (!paymentData.orderId || !paymentData.price || !paymentData.customerEmail) {
            return NextResponse.json(
                { error: 'Eksik bilgi. Tüm alanları doldurun.' },
                { status: 400 }
            );
        }

        // Get base URL for callback
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const callbackUrl = `${baseUrl}/api/payment/callback`;

        // Initiate payment with iyzico
        const result = await initiatePayment(paymentData, callbackUrl);

        if (result.success && result.paymentUrl) {
            return NextResponse.json({
                success: true,
                paymentUrl: result.paymentUrl,
                token: result.token,
            }, { headers: rateLimitResult.headers });
        } else {
            return NextResponse.json({
                success: false,
                error: result.errorMessage || 'Ödeme başlatılamadı',
            }, { status: 400, headers: rateLimitResult.headers });
        }
    } catch (error: any) {
        console.error('Payment initiation error:', error);
        return NextResponse.json({
            success: false,
            error: error.message || 'Ödeme işlemi sırasında hata oluştu',
        }, { status: 500 });
    }
}
