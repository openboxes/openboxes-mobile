import apiClient from '../utils/ApiClient';

export interface PaginationParams {
  max?: number;
  offset?: number;
}

export function getProducts(pagination?: PaginationParams) {
  const params: string[] = [];

  if (pagination?.max !== undefined) {
    params.push(`max=${pagination.max}`);
  }
  if (pagination?.offset !== undefined) {
    params.push(`offset=${pagination.offset}`);
  }

  const qs = params.length ? `?${params.join('&')}` : '';
  return apiClient.get(`/generic/product${qs}`);
}

export function searchProductsByName(name: string) {
  return apiClient.post('/mobile/products/search', {
    searchAttributes: [
      {
        property: 'name',
        operator: 'like',
        value: `${name}%`
      }
    ]
  });
}

export function searchProductByCode(productCode: string) {
  return apiClient.post('/generic/product/search', {
    searchAttributes: [
      {
        property: 'productCode',
        operator: 'like',
        value: `${productCode}%`
      }
    ]
  });
}

export function searchProductGlobally(value: string) {
  return apiClient.post('/mobile/products/search', { value: `${value}` });
}

export function searchProductsByCategory(category: any) {
  return apiClient.post('/generic/product/search', {
    searchAttributes: [
      {
        property: 'category.id',
        operator: 'eq',
        value: category.id
      }
    ]
  });
}

export function getProductById(id: any) {
  return apiClient.get(`/mobile/products/${id}/details`);
}

export function printLabel(data: any) {
  return apiClient.post(`/${data.type}/${data.productId}/labels/${data.barcodeId}`, {});
}

export function stockAdjustments(requestBody: any) {
  return apiClient.post('/stockAdjustments', requestBody);
}

export function searchBarcode(id: string) {
  return apiClient.get(`/globalSearch?id=${encodeURIComponent(id)}`, {});
}

export function getProductByBarcode(barcode: string) {
  return apiClient.get(`/barcodes?id=${encodeURIComponent(barcode)}`);
}

// Every product a scanned code identifies; the backend decides which codes identify a product
export function lookupProductsByCode(code: string) {
  return apiClient.get(`/mobile/products/lookup?searchTerm=${encodeURIComponent(code)}`);
}

export function updateProductIdentifier(id: string, type: string, value: string) {
  return apiClient.put(`/mobile/products/${id}/identifiers`, {
    identifier: { type, value }
  });
}

export function removeProductIdentifier(id: string, type: string) {
  return apiClient.put(`/mobile/products/${id}/identifiers`, {
    identifier: { type, clear: true }
  });
}
