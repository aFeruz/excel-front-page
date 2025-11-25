import axios from 'axios';

// Types based on Java classes
export enum ExcelValidationErrorCode {
  CATEGORY_NOT_FOUND = 'CATEGORY_NOT_FOUND',
  COLOR_NOT_FOUND = 'COLOR_NOT_FOUND',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  INVALID_PRICE = 'INVALID_PRICE',
  INVALID_NAME = 'INVALID_NAME',
  IMAGES_NOT_FOUND = 'IMAGES_NOT_FOUND',
}

export interface ExcelValidationError {
  field: string;
  errorCode: ExcelValidationErrorCode;
  message: string;
  originalValue: string;
}

export interface Color {
  // Assuming Color structure based on typical usage, or it might be an enum/object in Java.
  // Given it wasn't fully detailed, I'll treat it as an object with at least a name or code.
  // If it's a simple string in JSON, this might need adjustment.
  // For now, I'll map it to any to be safe, or a string if it's an enum name.
  // Let's assume it's an object or string. The Java code says `Color color`.
  // I'll use `any` for now to avoid breakage, but ideally it should be defined.
  [key: string]: any;
}

export interface ExcelResponse {
  id: string;
  retailerId: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  color: Color;
  size: string;
  description: string;
  images: string[]; // Set<String> -> string[]
  price: number;
  quantity: number;
  status: string;
  createdBy: string;
  deletedDate: string | null;
  updatedBy: string;
  updatedDate: string | null;
  validationErrors: Record<string, ExcelValidationError>;
}

export interface UpdaterExcelProductRequest {
  productName?: string;
  categoryId?: string;
  categoryName?: string;
  color?: Color;
  size?: string;
  description?: string;
  images?: string[];
  price?: number;
  quantity?: number;
}

export interface Page<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// API Client
// Using relative paths to leverage Vite proxy
const API_URL = '/api/catalog/v1/excel';
const FILE_API_URL = '/api/files/v1';

const api = axios.create({
  baseURL: API_URL,
});

const fileApi = axios.create({
  baseURL: FILE_API_URL,
});

export interface UploadResultResponse {
  message: string;
}

export const excelService = {
  uploadExcel: async (file: File): Promise<UploadResultResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<UploadResultResponse>('/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getParsedProducts: async (page: number = 0, size: number = 20): Promise<Page<ExcelResponse>> => {
    const response = await api.get<Page<ExcelResponse>>(`/list?page=${page}&size=${size}`);
    return response.data;
  },

  uploadProducts: async (products: ExcelResponse[]): Promise<void> => {
    await api.post('/upload', products);
  },

  updateProduct: async (id: string, updates: UpdaterExcelProductRequest): Promise<ExcelResponse> => {
    const response = await api.patch<ExcelResponse>(`/update/${id}`, updates);
    return response.data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/${id}`);
  },

  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fileApi.post<string>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
