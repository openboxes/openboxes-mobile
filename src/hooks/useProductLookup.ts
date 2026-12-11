import { useCallback } from 'react';

import { lookupProductsByCodeAction } from '../redux/actions/products';
import { useScanLookup } from './useScanLookup';

export type ProductLookupResult =
  | { productIds: string[]; error?: undefined }
  | { productIds?: undefined; error: string };

const toProductIds = (response: any): string[] => {
  const products: any[] = Array.isArray(response?.data) ? response.data : [];
  return products.map((product) => product?.id).filter(Boolean);
};

// Resolves a scanned code to the ids of the products it identifies. The backend decides which codes
// (product code, UPC, full part number, ...) identify a product, so screens compare product ids only.
// Pending lookups are handled by useScanLookup (latest scan wins, dropped when the screen loses focus).
export function useProductLookup() {
  const {
    lookup: lookupCode,
    isLookingUp,
    cancel
  } = useScanLookup({
    createAction: lookupProductsByCodeAction,
    mapResponse: toProductIds,
    errorMessage: 'Could not verify the scanned product'
  });

  const lookup = useCallback(
    (code: string, onResult: (result: ProductLookupResult) => void) => {
      lookupCode(code, (result) =>
        onResult(result.error === undefined ? { productIds: result.value } : { error: result.error })
      );
    },
    [lookupCode]
  );

  return { lookup, isLookingUp, cancel };
}
