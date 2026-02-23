import Iyzipay from 'iyzipay';

// iyzico configuration
const iyzipay = new Iyzipay({
    apiKey: process.env.IYZICO_API_KEY || 'sandbox-api-key',
    secretKey: process.env.IYZICO_SECRET_KEY || 'sandbox-secret-key',
    uri: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com',
});

export interface PaymentRequest {
    orderId: string;
    price: number;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
    customerCity: string;
    items: Array<{
        id: string;
        name: string;
        category: string;
        price: number;
        quantity: number;
    }>;
}

export interface PaymentResponse {
    success: boolean;
    paymentId?: string;
    paymentUrl?: string;
    errorMessage?: string;
    token?: string;
}

/**
 * Ödeme başlatma (3D Secure)
 */
export async function initiatePayment(
    request: PaymentRequest,
    callbackUrl: string
): Promise<PaymentResponse> {
    try {
        const requestPayload: any = {
            locale: Iyzipay.LOCALE.TR,
            conversationId: request.orderId,
            price: request.price.toFixed(2),
            paidPrice: request.price.toFixed(2),
            currency: Iyzipay.CURRENCY.TRY,
            basketId: request.orderId,
            paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
            callbackUrl: callbackUrl,
            enabledInstallments: [1, 2, 3, 6, 9],

            buyer: {
                id: `BUYER-${Date.now()}`,
                name: request.customerName.split(' ')[0],
                surname: request.customerName.split(' ').slice(1).join(' ') || 'N/A',
                gsmNumber: request.customerPhone,
                email: request.customerEmail,
                identityNumber: '11111111111', // Production'da gerçek TC kimlik no
                registrationAddress: request.customerAddress,
                city: request.customerCity,
                country: 'Turkey',
            },

            shippingAddress: {
                contactName: request.customerName,
                city: request.customerCity,
                country: 'Turkey',
                address: request.customerAddress,
            },

            billingAddress: {
                contactName: request.customerName,
                city: request.customerCity,
                country: 'Turkey',
                address: request.customerAddress,
            },

            basketItems: request.items.map((item) => ({
                id: item.id,
                name: item.name,
                category1: item.category,
                itemType: Iyzipay.BASKET_ITEM_TYPE.PHYSICAL,
                price: (item.price * item.quantity).toFixed(2),
            })),
        };

        return new Promise((resolve) => {
            iyzipay.checkoutFormInitialize.create(requestPayload, (err: any, result: any) => {
                if (err) {
                    console.error('iyzico error:', err);
                    resolve({
                        success: false,
                        errorMessage: err.errorMessage || 'Ödeme başlatılamadı',
                    });
                    return;
                }

                if (result.status === 'success') {
                    resolve({
                        success: true,
                        paymentUrl: result.paymentPageUrl,
                        token: result.token,
                        paymentId: result.conversationId,
                    });
                } else {
                    resolve({
                        success: false,
                        errorMessage: result.errorMessage || 'Ödeme başlatılamadı',
                    });
                }
            });
        });
    } catch (error: any) {
        return {
            success: false,
            errorMessage: error.message || 'Bir hata oluştu',
        };
    }
}

/**
 * Ödeme sonucunu kontrol et
 */
export async function checkPaymentResult(token: string): Promise<{
    success: boolean;
    paid: boolean;
    orderId?: string;
    paymentId?: string;
    errorMessage?: string;
}> {
    try {
        return new Promise((resolve) => {
            iyzipay.checkoutForm.retrieve({ token }, (err: any, result: any) => {
                if (err) {
                    resolve({
                        success: false,
                        paid: false,
                        errorMessage: err.errorMessage,
                    });
                    return;
                }

                resolve({
                    success: true,
                    paid: result.paymentStatus === 'SUCCESS',
                    orderId: result.basketId,
                    paymentId: result.paymentId,
                    errorMessage: result.errorMessage,
                });
            });
        });
    } catch (error: any) {
        return {
            success: false,
            paid: false,
            errorMessage: error.message,
        };
    }
}

/**
 * Test kartı bilgileri
 */
export const TEST_CARDS = {
    success: {
        cardNumber: '5528790000000008',
        expireMonth: '12',
        expireYear: '2030',
        cvc: '123',
        cardHolderName: 'John Doe',
    },
    failure: {
        cardNumber: '5406670000000009',
        expireMonth: '12',
        expireYear: '2030',
        cvc: '123',
        cardHolderName: 'John Doe',
    },
};
