import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

import { useProductLookup } from '../src/hooks/useProductLookup';
import { LOOKUP_PRODUCTS_BY_CODE_REQUEST } from '../src/redux/actions/products';

const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch
}));

jest.mock('@react-navigation/native', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    useFocusEffect: (effect: () => (() => void) | void) => useEffect(() => effect(), [effect])
  };
});

// Pending-lookup handling (latest scan wins, blur, unmount) is covered by useScanLookup-test.
function setup() {
  const hook: { current: ReturnType<typeof useProductLookup> } = { current: null as any };
  function Harness() {
    hook.current = useProductLookup();
    return null;
  }
  act(() => {
    TestRenderer.create(<Harness />);
  });
  return hook;
}

const callbackOf = (call: number) => mockDispatch.mock.calls[call][0].callback;

describe('useProductLookup', () => {
  beforeEach(() => {
    mockDispatch.mockReset();
  });

  it('looks up the trimmed code with the product lookup action', () => {
    const hook = setup();
    act(() => hook.current.lookup(' 370V/GRO 777 ', jest.fn()));
    expect(mockDispatch.mock.calls[0][0]).toMatchObject({
      type: LOOKUP_PRODUCTS_BY_CODE_REQUEST,
      payload: { code: '370V/GRO 777' }
    });
    expect(hook.current.isLookingUp).toBe(true);
  });

  it('maps the response to product ids', () => {
    const hook = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('370V/GRO 777', onResult));
    act(() => callbackOf(0)({ data: [{ id: 'p1' }, { id: 'p2' }, {}] }));
    expect(onResult).toHaveBeenCalledWith({ productIds: ['p1', 'p2'] });
    expect(hook.current.isLookingUp).toBe(false);
  });

  it('treats a missing or non-list response as no products', () => {
    const hook = setup();
    const first = jest.fn();
    const second = jest.fn();

    act(() => hook.current.lookup('A', first));
    act(() => callbackOf(0)({}));
    act(() => hook.current.lookup('B', second));
    act(() => callbackOf(1)({ data: { id: 'p1' } }));

    expect(first).toHaveBeenCalledWith({ productIds: [] });
    expect(second).toHaveBeenCalledWith({ productIds: [] });
  });

  it('maps an error to a product message', () => {
    const hook = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('X', onResult));
    act(() => callbackOf(0)({ error: true, errorMessage: 'Network Error' }));
    expect(onResult).toHaveBeenCalledWith({ error: 'Could not verify the scanned product: Network Error' });
  });
});
