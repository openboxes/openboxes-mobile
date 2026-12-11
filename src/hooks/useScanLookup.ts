import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { AnyAction } from 'redux';

type LookupCallback = (response: any) => void;

export type ScanLookupResult<T> = { value: T; error?: undefined } | { value?: undefined; error: string };

export interface ScanLookupOptions<T> {
  // Builds the request for a scanned code, e.g. lookupProductsByCodeAction or lookupLocationByCodeAction
  createAction: (code: string, callback: LookupCallback) => AnyAction;
  // Turns a successful response into the result the screen compares against
  mapResponse: (response: any) => T;
  // Shown before the server's message when the lookup fails
  errorMessage: string;
}

// Looks up a scanned code (a product, a bin location, ...) on the server, for screens that validate scans.
// The latest scan wins: a different code submitted while a lookup is in flight replaces it, and the replaced
// lookup's result is dropped. Repeating the code already in flight (a double fire) is ignored.
// A lookup still pending when the screen loses focus (or unmounts) is abandoned: its result is dropped,
// so a late response can't act on a screen the user has already left.
export function useScanLookup<T>(options: ScanLookupOptions<T>) {
  const dispatch = useDispatch();
  const [isLookingUp, setIsLookingUp] = useState(false);
  const requestId = useRef(0);
  const pendingCode = useRef<string | null>(null);
  // The latest options, so callers can pass an inline object without changing lookup's identity
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const cancel = useCallback(() => {
    requestId.current += 1;
    pendingCode.current = null;
    setIsLookingUp(false);
  }, []);

  useFocusEffect(useCallback(() => cancel, [cancel]));

  const lookup = useCallback(
    (code: string, onResult: (result: ScanLookupResult<T>) => void) => {
      const trimmed = code.trim();
      if (trimmed === pendingCode.current) {
        return;
      }
      requestId.current += 1;
      const id = requestId.current;
      pendingCode.current = trimmed;
      setIsLookingUp(true);
      const { createAction, mapResponse, errorMessage } = optionsRef.current;
      dispatch(
        createAction(trimmed, (response: any) => {
          if (id !== requestId.current) {
            return;
          }
          pendingCode.current = null;
          setIsLookingUp(false);
          if (!response || response.error) {
            onResult({ error: `${errorMessage}: ${response?.errorMessage || 'Something went wrong.'}` });
            return;
          }
          onResult({ value: mapResponse(response) });
        })
      );
    },
    [dispatch]
  );

  return { lookup, isLookingUp, cancel };
}
