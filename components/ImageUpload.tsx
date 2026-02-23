'use client';

import { useState, useRef } from 'react';

interface ImageUploadProps {
    currentImage?: string;
    onImageChange: (imageDataUrl: string) => void;
}

export default function ImageUpload({ currentImage, onImageChange }: ImageUploadProps) {
    const [preview, setPreview] = useState<string>(currentImage || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Lütfen bir resim dosyası seçin!');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('Resim boyutu 5MB\'dan küçük olmalıdır!');
            return;
        }

        // Read file and create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            setPreview(result);
            onImageChange(result);
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveImage = () => {
        setPreview('');
        onImageChange('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-4">
            <label className="block text-sm font-bold text-gray-700 mb-2">
                Ürün Görseli
            </label>

            {preview ? (
                <div className="relative">
                    <div className="w-full h-64 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl flex items-center justify-center overflow-hidden border-2 border-amber-200">
                        <img
                            src={preview}
                            alt="Preview"
                            className="max-w-full max-h-full object-contain"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors shadow-lg"
                    >
                        🗑️ Sil
                    </button>
                </div>
            ) : (
                <div className="w-full h-64 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-gray-400">
                    <span className="text-6xl mb-4">🖼️</span>
                    <p className="text-gray-600 mb-2">Henüz resim yüklenmedi</p>
                </div>
            )}

            <div className="flex gap-4">
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
                >
                    📁 Resim Seç
                </button>
                {!preview && (
                    <button
                        type="button"
                        onClick={() => {
                            setPreview('🌰');
                            onImageChange('🌰');
                        }}
                        className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-800 py-3 rounded-lg font-semibold transition-all border-2 border-amber-300"
                    >
                        🌰 Varsayılan Icon Kullan
                    </button>
                )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />

            <p className="text-sm text-gray-500">
                💡 Desteklenen formatlar: JPG, PNG, GIF (Max 5MB)
            </p>
        </div>
    );
}
