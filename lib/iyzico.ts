
// Mock Iyzico Library
import Iyzipay from 'iyzipay';

const iyzipay = new Iyzipay({
    apiKey: process.env.IYZICO_API_KEY!,
    secretKey: process.env.IYZICO_SECRET_KEY!,
    uri: process.env.IYZICO_BASE_URL!
});

export const initializePayment = (data: any): Promise<any> => {
    return new Promise((resolve, reject) => {
        // Burada Iyzico'ya gerçek istek atıyoruz.
        iyzipay.checkoutFormInitialize.create(data, (err: any, result: any) => {
            if (err) {
                console.error("Iyzico Init Error", err);
                reject(err);
            }
            else resolve(result);
        });
    });
};

export const retrievePaymentResult = (token: string): Promise<any> => {
    return new Promise((resolve, reject) => {
        iyzipay.checkoutForm.retrieve({ token }, (err: any, result: any) => {
            if (err) reject(err);
            else resolve(result);
        });
    });
}
