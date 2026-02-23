
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

export interface JWTPayload {
    username: string;
    role: string;
    userId?: string;
    iat?: number;
    exp?: number;
}

// Edge-compatible verification for Middleware
// Bu fonksiyon Node.js modüllerini (jsonwebtoken, bcrypt) kullanmaz.
export const verifyTokenEdge = async (token: string): Promise<JWTPayload | null> => {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;

        const [headerB64, payloadB64, signatureB64] = parts;

        const secretEncoder = new TextEncoder();
        const secretKeyData = secretEncoder.encode(JWT_SECRET);

        const key = await crypto.subtle.importKey(
            'raw',
            secretKeyData,
            { name: 'HMAC', hash: 'SHA-256' },
            false,
            ['verify']
        );

        const dataEncoder = new TextEncoder();
        const data = dataEncoder.encode(`${headerB64}.${payloadB64}`);

        // Base64URL to Binary String
        const signatureBinStr = atob(signatureB64.replace(/-/g, '+').replace(/_/g, '/'));

        // Binary String to Uint8Array
        const signature = new Uint8Array(signatureBinStr.length);
        for (let i = 0; i < signatureBinStr.length; i++) {
            signature[i] = signatureBinStr.charCodeAt(i);
        }

        const isValid = await crypto.subtle.verify(
            'HMAC',
            key,
            signature,
            data
        );

        if (!isValid) return null;

        // Decode Payload
        const payloadJson = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
        const payload = JSON.parse(payloadJson) as JWTPayload;

        // Check expiration
        if (payload.exp && Date.now() >= payload.exp * 1000) {
            return null;
        }

        return payload;
    } catch (error) {
        // console.error('Edge verify error:', error);
        return null; // Token geçersiz
    }
};
