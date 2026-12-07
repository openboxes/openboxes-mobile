import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import { lookupProductsByCodeAction } from '../redux/actions/products';

export type ProductLookupResult =
  | { productIds: string[]; error?: undefined }
  | { productIds?: undefined; error: string };

// Resolves a scanned code to the ids of the products it identifies. The backend decides which codes
// (product code, UPC, full part number, ...) identify a product, so screens compare product ids only.
export function useProductLookup() {
  const dispatch = useDispatch();
  const [isLookingUp, setIsLookingUp] = useState(false);
  const pending = useRef(false);
  const mounted = useRef(true);

  useEffect(
    () => () => {
      mounted.current = false;
    },
    []
  );

  // Scans arriving while a lookup is in flight are ignored, so one scan can't be handled twice.
  const lookup = useCallback(
    (code: string, onResult: (result: ProductLookupResult) => void) => {
      if (pending.current) {
        return;
      }
      pending.current = true;
      setIsLookingUp(true);
      dispatch(
        lookupProductsByCodeAction(code.trim(), (response: any) => {
          pending.current = false;
          if (!mounted.current) {
            return;
          }
          setIsLookingUp(false);
          if (!response || response.error) {
            onResult({
              error: `Could not verify the scanned product: ${response?.errorMessage || 'Something went wrong.'}`
            });
            return;
          }
          const products: any[] = Array.isArray(response.data) ? response.data : [];
          onResult({ productIds: products.map((product) => product?.id).filter(Boolean) });
        })
      );
    },
    [dispatch]
  );

  return { lookup, isLookingUp };
}
