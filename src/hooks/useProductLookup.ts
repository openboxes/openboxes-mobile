import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import { lookupProductsByCodeAction } from '../redux/actions/products';

export type ProductLookupResult =
  | { productIds: string[]; error?: undefined }
  | { productIds?: undefined; error: string };

// Resolves a scanned code to the ids of the products it identifies. The backend decides which codes
// (product code, UPC, full part number, ...) identify a product, so screens compare product ids only.
// A lookup still pending when the screen loses focus (or unmounts) is abandoned: its result is dropped,
// so a late response can't act on a screen the user has already left.
export function useProductLookup() {
  const dispatch = useDispatch();
  const [isLookingUp, setIsLookingUp] = useState(false);
  const requestId = useRef(0);
  const pendingCode = useRef<string | null>(null);

  const cancel = useCallback(() => {
    requestId.current += 1;
    pendingCode.current = null;
    setIsLookingUp(false);
  }, []);

  useFocusEffect(useCallback(() => cancel, [cancel]));

  // The latest scan wins: a different code submitted while a lookup is in flight replaces it, and the
  // replaced lookup's result is dropped. Repeating the code already in flight (a double fire) is ignored.
  const lookup = useCallback(
    (code: string, onResult: (result: ProductLookupResult) => void) => {
      const trimmed = code.trim();
      if (trimmed === pendingCode.current) {
        return;
      }
      requestId.current += 1;
      const id = requestId.current;
      pendingCode.current = trimmed;
      setIsLookingUp(true);
      dispatch(
        lookupProductsByCodeAction(trimmed, (response: any) => {
          if (id !== requestId.current) {
            return;
          }
          pendingCode.current = null;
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

  return { lookup, isLookingUp, cancel };
}
