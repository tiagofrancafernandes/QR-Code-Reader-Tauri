import jsQR from 'jsqr';
import type { QrType } from '../types/qr';

export function detectQrType(raw: string): QrType {
    const value = raw.trim();
    if (/^https?:\/\//i.test(value)) return 'url';
    if (/^WIFI:/i.test(value)) return 'wifi';
    if (/^mailto:/i.test(value)) return 'email';
    if (/^tel:/i.test(value)) return 'phone';
    if (/^(smsto:|sms:)/i.test(value)) return 'sms';
    if (/^geo:/i.test(value)) return 'geo';
    return 'text';
}

export function parseWifiInfo(raw: string): { ssid?: string; type?: string; password?: string } {
    const ssidMatch = raw.match(/S:([^;]*)/i);
    const typeMatch = raw.match(/T:([^;]*)/i);
    const passMatch = raw.match(/P:([^;]*)/i);
    return {
        ssid: ssidMatch?.[1],
        type: typeMatch?.[1],
        password: passMatch?.[1],
    };
}

export async function decodeQrFromBytes(bytes: Uint8Array, mimeType = 'image/png'): Promise<string | null> {
    const blob = new Blob([bytes.slice()], { type: mimeType });
    const url = URL.createObjectURL(blob);

    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('Falha ao carregar imagem'));
            image.src = url;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
        });

        return code ? code.data : null;
    } finally {
        URL.revokeObjectURL(url);
    }
}
