import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 60 }); // 60 saniye TTL

interface RateLimitConfig {
    windowMs: number; // Zaman penceresi (ms)
    maxRequests: number; // Maksimum istek sayısı
}

const defaultConfig: RateLimitConfig = {
    windowMs: 60 * 1000, // 1 dakika
    maxRequests: 100, // 100 istek/dakika
};

export const checkRateLimit = (
    identifier: string,
    config: RateLimitConfig = defaultConfig
): { allowed: boolean; remaining: number; resetTime: number } => {
    const key = `ratelimit:${identifier}`;
    const now = Date.now();

    let data = cache.get<{ count: number; resetTime: number }>(key);

    if (!data || now > data.resetTime) {
        // Yeni pencere başlat
        data = {
            count: 1,
            resetTime: now + config.windowMs,
        };
        cache.set(key, data, config.windowMs / 1000);

        return {
            allowed: true,
            remaining: config.maxRequests - 1,
            resetTime: data.resetTime,
        };
    }

    if (data.count >= config.maxRequests) {
        return {
            allowed: false,
            remaining: 0,
            resetTime: data.resetTime,
        };
    }

    data.count++;
    cache.set(key, data, (data.resetTime - now) / 1000);

    return {
        allowed: true,
        remaining: config.maxRequests - data.count,
        resetTime: data.resetTime,
    };
};

export const rateLimitMiddleware = (
    req: Request,
    config?: RateLimitConfig
): { allowed: boolean; headers: Record<string, string> } => {
    // IP'yi al (production'da proxy header'larından)
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ||
        req.headers.get('x-real-ip') ||
        'unknown';

    const result = checkRateLimit(ip, config);

    const headers = {
        'X-RateLimit-Limit': config?.maxRequests.toString() || defaultConfig.maxRequests.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
    };

    return {
        allowed: result.allowed,
        headers,
    };
};

// API route'lar için rate limit konfigürasyonları
export const rateLimitConfigs = {
    strict: { windowMs: 60 * 1000, maxRequests: 10 }, // 10 req/min (login, register)
    normal: { windowMs: 60 * 1000, maxRequests: 100 }, // 100 req/min (genel API)
    loose: { windowMs: 60 * 1000, maxRequests: 300 }, // 300 req/min (public content)
};
