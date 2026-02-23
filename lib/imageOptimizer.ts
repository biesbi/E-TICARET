import sharp from 'sharp';

export interface ImageOptimizationOptions {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
}

const defaultOptions: ImageOptimizationOptions = {
    width: 800,
    quality: 80,
    format: 'webp',
};

/**
 * Optimize image from base64 data URL
 */
export async function optimizeImageFromDataURL(
    dataURL: string,
    options: ImageOptimizationOptions = {}
): Promise<string> {
    try {
        // Extract base64 data
        const base64Data = dataURL.split(',')[1];
        if (!base64Data) {
            throw new Error('Invalid data URL');
        }

        const buffer = Buffer.from(base64Data, 'base64');
        const opts = { ...defaultOptions, ...options };

        // Process image with sharp
        let sharpInstance = sharp(buffer);

        // Resize if dimensions provided
        if (opts.width || opts.height) {
            sharpInstance = sharpInstance.resize(opts.width, opts.height, {
                fit: 'inside',
                withoutEnlargement: true,
            });
        }

        // Convert format
        switch (opts.format) {
            case 'webp':
                sharpInstance = sharpInstance.webp({ quality: opts.quality });
                break;
            case 'jpeg':
                sharpInstance = sharpInstance.jpeg({ quality: opts.quality });
                break;
            case 'png':
                sharpInstance = sharpInstance.png({ quality: opts.quality });
                break;
        }

        const optimizedBuffer = await sharpInstance.toBuffer();
        const optimizedBase64 = optimizedBuffer.toString('base64');

        return `data:image/${opts.format};base64,${optimizedBase64}`;
    } catch (error) {
        console.error('Image optimization error:', error);
        return dataURL; // Return original if optimization fails
    }
}

/**
 * Get image metadata
 */
export async function getImageMetadata(dataURL: string) {
    try {
        const base64Data = dataURL.split(',')[1];
        const buffer = Buffer.from(base64Data, 'base64');
        const metadata = await sharp(buffer).metadata();

        return {
            width: metadata.width,
            height: metadata.height,
            format: metadata.format,
            size: buffer.length,
            sizeInKB: Math.round(buffer.length / 1024),
            sizeInMB: Math.round((buffer.length / 1024 / 1024) * 100) / 100,
        };
    } catch (error) {
        console.error('Error getting image metadata:', error);
        return null;
    }
}

/**
 * Validate image size
 */
export function validateImageSize(
    dataURL: string,
    maxSizeInMB: number = 5
): boolean {
    try {
        const base64Data = dataURL.split(',')[1];
        const buffer = Buffer.from(base64Data, 'base64');
        const sizeInMB = buffer.length / 1024 / 1024;

        return sizeInMB <= maxSizeInMB;
    } catch (error) {
        return false;
    }
}

/**
 * Create thumbnail
 */
export async function createThumbnail(
    dataURL: string,
    size: number = 150
): Promise<string> {
    return optimizeImageFromDataURL(dataURL, {
        width: size,
        height: size,
        quality: 70,
        format: 'webp',
    });
}

/**
 * Optimize for product display
 */
export async function optimizeProductImage(dataURL: string): Promise<{
    original: string;
    optimized: string;
    thumbnail: string;
    metadata: any;
}> {
    const metadata = await getImageMetadata(dataURL);

    const optimized = await optimizeImageFromDataURL(dataURL, {
        width: 800,
        height: 800,
        quality: 85,
        format: 'webp',
    });

    const thumbnail = await createThumbnail(dataURL, 200);

    return {
        original: dataURL,
        optimized,
        thumbnail,
        metadata,
    };
}
