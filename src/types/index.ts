export type LayoutType = '3-cut' | '4-cut';

export interface Frame {
  id: string;
  name: string;
  thumbnailUrl: string;
  styleGuideUrl: string | null;
}

export interface Concept {
  id: string;
  label: string;
  description: string;
  previewImageUrl: string;
}

export interface AIStyle {
  id: string;
  keyword: string;
  moodImageUrl: string;
  referenceImageUrl: string | null;
  prompt: string | null;
}

export interface Brand {
  id: string;
  code: string;
  name: string;
  brandColor: string;
  logoUrl: string | null;
  serviceName: string;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface Ad {
  id: string;
  brandId: string | null;  // null = 전체
  title: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  createdAt: string;
}

export type ErrorType = 'server' | 'expired' | 'notfound';
