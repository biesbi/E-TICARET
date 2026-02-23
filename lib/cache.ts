import NodeCache from 'node-cache';

// Global cache instance
const cache = new NodeCache({
    stdTTL: 300, // Default 5 dakika
    checkperiod: 60, // Her 60 saniyede bir expired key'leri temizle
    useClones: false, // Performance için
});

export const CacheService = {
    // Veri kaydet
    set: <T>(key: string, value: T, ttl?: number): boolean => {
        return cache.set(key, value, ttl || 300);
    },

    // Veri al
    get: <T>(key: string): T | undefined => {
        return cache.get<T>(key);
    },

    // Veri sil
    delete: (key: string): number => {
        return cache.del(key);
    },

    // Pattern'e göre sil
    deletePattern: (pattern: string): number => {
        const keys = cache.keys().filter(key => key.includes(pattern));
        return cache.del(keys);
    },

    // Tüm cache'i temizle
    flush: (): void => {
        cache.flushAll();
    },

    // Key var mı kontrol et
    has: (key: string): boolean => {
        return cache.has(key);
    },

    // İstatistikler
    stats: () => {
        return cache.getStats();
    },
};

// Cache key'leri için helper fonksiyonlar
export const CacheKeys = {
    products: () => 'products:all',
    product: (id: string) => `products:${id}`,
    featuredProducts: () => 'products:featured',
    orders: () => 'orders:all',
    order: (id: string) => `orders:${id}`,
    adminStats: () => 'admin:stats',
};

// Cache decorator for async functions
export function Cached(ttl: number = 300) {
    return function (
        target: any,
        propertyName: string,
        descriptor: PropertyDescriptor
    ) {
        const method = descriptor.value;

        descriptor.value = async function (...args: any[]) {
            const cacheKey = `${propertyName}:${JSON.stringify(args)}`;

            const cached = CacheService.get(cacheKey);
            if (cached !== undefined) {
                console.log(`Cache HIT: ${cacheKey}`);
                return cached;
            }

            console.log(`Cache MISS: ${cacheKey}`);
            const result = await method.apply(this, args);
            CacheService.set(cacheKey, result, ttl);

            return result;
        };
    };
}

export default CacheService;
