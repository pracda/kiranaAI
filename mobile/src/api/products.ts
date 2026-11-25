import { apiRequest } from './client';

export type ProductStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export type ApiProduct = {
  id: string;
  name: string;
  unit: string;
  sku?: string;
  categoryId?: string;
  sellingPrice: number;
  purchasePrice: number;
  stock: number;
  reorderLevel: number;
  status: ProductStatus;
  active: boolean;
};

export type ApiMovement = {
  id: string;
  productId: string;
  type: 'RECEIVED' | 'SOLD' | 'RETURN' | 'DAMAGE' | 'ADJUSTMENT';
  quantityDelta: number;
  resultingStock: number;
  reason?: string;
  createdAt: string;
};

type Ctx = { accessToken: string; businessId: string };

export function listProducts({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiProduct[]>('/api/v1/products', { accessToken, businessId });
}

export function getProduct({ accessToken, businessId }: Ctx, id: string) {
  return apiRequest<ApiProduct>(`/api/v1/products/${id}`, { accessToken, businessId });
}

export function createProduct(
  { accessToken, businessId }: Ctx,
  input: {
    name: string;
    unit: string;
    sku?: string;
    categoryId?: string;
    sellingPrice: number;
    purchasePrice: number;
    openingStock: number;
    reorderLevel: number;
  },
) {
  return apiRequest<ApiProduct>('/api/v1/products', {
    method: 'POST',
    accessToken,
    businessId,
    body: input,
  });
}

export function listMovements({ accessToken, businessId }: Ctx, productId: string) {
  return apiRequest<ApiMovement[]>(`/api/v1/products/${productId}/movements`, { accessToken, businessId });
}

export function recordMovement(
  { accessToken, businessId }: Ctx,
  productId: string,
  input: { type: ApiMovement['type']; quantity: number; reason?: string },
) {
  return apiRequest<ApiMovement>(`/api/v1/products/${productId}/movements`, {
    method: 'POST',
    accessToken,
    businessId,
    body: input,
  });
}
