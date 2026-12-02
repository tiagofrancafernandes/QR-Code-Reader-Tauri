export type QrType = 'url' | 'wifi' | 'email' | 'phone' | 'sms' | 'geo' | 'text';

export interface QrItem {
    id: string;
    value: string;
    type: QrType;
    label: string;
    tags: string[];
    favorite: boolean;
    source: 'camera' | 'file';
    createdAt: number;
}
