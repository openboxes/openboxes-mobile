import React from 'react';
import TestRenderer, { act, ReactTestRenderer } from 'react-test-renderer';

import { useProductLookup } from '../src/hooks/useProductLookup';

const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch
}));

// Runs the focus effect on mount; its cleanup is kept so a test can simulate the screen losing focus.
const mockFocus: { cleanup: (() => void) | null } = { cleanup: null };
jest.mock('@react-navigation/native', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    useFocusEffect: (effect: () => (() => void) | void) => {
      useEffect(() => {
        const cleanup = effect();
        mockFocus.cleanup = cleanup || null;
        return cleanup;
      }, [effect]);
    }
  };
});

function setup() {
  const hook: { current: ReturnType<typeof useProductLookup> } = { current: null as any };
  function Harness() {
    hook.current = useProductLookup();
    return null;
  }
  let renderer: ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(<Harness />);
  });
  return { hook, unmount: () => act(() => renderer.unmount()) };
}

const callbackOf = (call: number) => mockDispatch.mock.calls[call][0].callback;
const blur = () => act(() => mockFocus.cleanup?.());

describe('useProductLookup', () => {
  beforeEach(() => {
    mockDispatch.mockReset();
    mockFocus.cleanup = null;
  });

  it('maps the response to product ids', () => {
    const { hook } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup(' 370V/GRO 777 ', onResult));
    expect(mockDispatch.mock.calls[0][0].payload.code).toBe('370V/GRO 777');
    expect(hook.current.isLookingUp).toBe(true);

    act(() => callbackOf(0)({ data: [{ id: 'p1' }, { id: 'p2' }] }));
    expect(onResult).toHaveBeenCalledWith({ productIds: ['p1', 'p2'] });
    expect(hook.current.isLookingUp).toBe(false);
  });

  it('maps an error to a message', () => {
    const { hook } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('X', onResult));
    act(() => callbackOf(0)({ error: true, errorMessage: 'Network Error' }));
    expect(onResult).toHaveBeenCalledWith({ error: 'Could not verify the scanned product: Network Error' });
  });

  it('ignores a scan while a lookup is pending', () => {
    const { hook } = setup();
    act(() => hook.current.lookup('A', jest.fn()));
    act(() => hook.current.lookup('B', jest.fn()));
    expect(mockDispatch).toHaveBeenCalledTimes(1);
  });

  it('drops the result of a lookup pending when the screen loses focus', () => {
    const { hook } = setup();
    const stale = jest.fn();

    act(() => hook.current.lookup('A', stale));
    blur();
    expect(hook.current.isLookingUp).toBe(false);

    act(() => callbackOf(0)({ data: [{ id: 'p1' }] }));
    expect(stale).not.toHaveBeenCalled();
  });

  it('accepts a new scan after the screen loses focus, and still drops the stale result', () => {
    const { hook } = setup();
    const stale = jest.fn();
    const fresh = jest.fn();

    act(() => hook.current.lookup('A', stale));
    blur();
    act(() => hook.current.lookup('B', fresh));
    expect(mockDispatch).toHaveBeenCalledTimes(2);

    act(() => callbackOf(0)({ data: [{ id: 'pA' }] }));
    act(() => callbackOf(1)({ data: [{ id: 'pB' }] }));
    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledWith({ productIds: ['pB'] });
  });

  it('drops the result of a lookup pending when the screen unmounts', () => {
    const { hook, unmount } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('A', onResult));
    unmount();
    callbackOf(0)({ data: [{ id: 'p1' }] });
    expect(onResult).not.toHaveBeenCalled();
  });
});
