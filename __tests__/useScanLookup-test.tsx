import React from 'react';
import TestRenderer, { act, ReactTestRenderer } from 'react-test-renderer';

import { ScanLookupOptions, useScanLookup } from '../src/hooks/useScanLookup';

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

// A stand-in lookup: the action carries the code and callback, and the result is the response's id.
const options: ScanLookupOptions<string> = {
  createAction: (code, callback) => ({ type: 'TEST_LOOKUP', payload: { code }, callback }),
  mapResponse: (response) => response.data?.id,
  errorMessage: 'Could not verify the scanned thing'
};

function setup() {
  const hook: { current: ReturnType<typeof useScanLookup> } = { current: null as any };
  function Harness() {
    // An inline options object, as a screen would pass it, re-created on every render
    hook.current = useScanLookup({ ...options });
    return null;
  }
  let renderer: ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(<Harness />);
  });
  return {
    hook,
    rerender: () => act(() => renderer.update(<Harness />)),
    unmount: () => act(() => renderer.unmount())
  };
}

const callbackOf = (call: number) => mockDispatch.mock.calls[call][0].callback;
const blur = () => act(() => mockFocus.cleanup?.());

describe('useScanLookup', () => {
  beforeEach(() => {
    mockDispatch.mockReset();
    mockFocus.cleanup = null;
  });

  it('dispatches the action for the trimmed code and maps the response', () => {
    const { hook } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup(' BIN-1 ', onResult));
    expect(mockDispatch.mock.calls[0][0]).toMatchObject({ type: 'TEST_LOOKUP', payload: { code: 'BIN-1' } });
    expect(hook.current.isLookingUp).toBe(true);

    act(() => callbackOf(0)({ data: { id: 'loc1' } }));
    expect(onResult).toHaveBeenCalledWith({ value: 'loc1' });
    expect(hook.current.isLookingUp).toBe(false);
  });

  it('prefixes the error message', () => {
    const { hook } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('X', onResult));
    act(() => callbackOf(0)({ error: true, errorMessage: 'Network Error' }));
    expect(onResult).toHaveBeenCalledWith({ error: 'Could not verify the scanned thing: Network Error' });
  });

  it('falls back to a generic message when the error has none, or there is no response', () => {
    const { hook } = setup();
    const first = jest.fn();
    const second = jest.fn();

    act(() => hook.current.lookup('X', first));
    act(() => callbackOf(0)({ error: true }));
    act(() => hook.current.lookup('Y', second));
    act(() => callbackOf(1)(undefined));

    expect(first).toHaveBeenCalledWith({ error: 'Could not verify the scanned thing: Something went wrong.' });
    expect(second).toHaveBeenCalledWith({ error: 'Could not verify the scanned thing: Something went wrong.' });
  });

  it('keeps the same lookup function across renders', () => {
    const { hook, rerender } = setup();
    const before = hook.current.lookup;
    rerender();
    expect(hook.current.lookup).toBe(before);
  });

  it('lets a different code replace a pending lookup and drops the replaced result', () => {
    const { hook } = setup();
    const partial = jest.fn();
    const complete = jest.fn();

    act(() => hook.current.lookup('370V/GRO', partial));
    act(() => hook.current.lookup('370V/GRO 777', complete));
    expect(mockDispatch).toHaveBeenCalledTimes(2);
    expect(mockDispatch.mock.calls[1][0].payload.code).toBe('370V/GRO 777');

    act(() => callbackOf(0)({ data: {} }));
    expect(partial).not.toHaveBeenCalled();
    expect(hook.current.isLookingUp).toBe(true);

    act(() => callbackOf(1)({ data: { id: 'p777' } }));
    expect(complete).toHaveBeenCalledWith({ value: 'p777' });
    expect(hook.current.isLookingUp).toBe(false);
  });

  it('drops the replaced result even when it arrives after the newer one', () => {
    const { hook } = setup();
    const first = jest.fn();
    const second = jest.fn();

    act(() => hook.current.lookup('A', first));
    act(() => hook.current.lookup('B', second));
    act(() => callbackOf(1)({ data: { id: 'B' } }));
    act(() => callbackOf(0)({ data: { id: 'A' } }));

    expect(second).toHaveBeenCalledWith({ value: 'B' });
    expect(first).not.toHaveBeenCalled();
    expect(hook.current.isLookingUp).toBe(false);
  });

  it('ignores a repeat of the code already being looked up', () => {
    const { hook } = setup();
    act(() => hook.current.lookup('A', jest.fn()));
    act(() => hook.current.lookup(' A ', jest.fn()));
    expect(mockDispatch).toHaveBeenCalledTimes(1);
  });

  it('drops the result of a cancelled lookup', () => {
    const { hook } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('A', onResult));
    act(() => hook.current.cancel());
    expect(hook.current.isLookingUp).toBe(false);

    act(() => callbackOf(0)({ data: { id: 'A' } }));
    expect(onResult).not.toHaveBeenCalled();
  });

  it('drops the result of a lookup pending when the screen loses focus', () => {
    const { hook } = setup();
    const stale = jest.fn();

    act(() => hook.current.lookup('A', stale));
    blur();
    expect(hook.current.isLookingUp).toBe(false);

    act(() => callbackOf(0)({ data: { id: 'A' } }));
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

    act(() => callbackOf(0)({ data: { id: 'A' } }));
    act(() => callbackOf(1)({ data: { id: 'B' } }));
    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledWith({ value: 'B' });
  });

  it('drops the result of a lookup pending when the screen unmounts', () => {
    const { hook, unmount } = setup();
    const onResult = jest.fn();

    act(() => hook.current.lookup('A', onResult));
    unmount();
    callbackOf(0)({ data: { id: 'A' } });
    expect(onResult).not.toHaveBeenCalled();
  });
});
