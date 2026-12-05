export type UserRole = "admin" | "client";

export interface JwtUserPayload {
  sub: string; // MongoDB User _id
  uid: string; // Firebase UID
  email: string;
  role: UserRole;
  name?: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoMetaData {
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  ogImage: string;
  noIndex: boolean;
  tldrSummary: string;
  faqs: SeoFaqItem[];
}
