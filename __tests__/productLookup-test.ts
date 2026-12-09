import { call } from 'redux-saga/effects';

import * as api from '../src/apis';
import { lookupProductsByCode } from '../src/apis/products';
import { lookupProductsByCodeAction } from '../src/redux/actions/products';
import { lookupProductsByCode as lookupProductsByCodeSaga } from '../src/redux/sagas/products';
import apiClient from '../src/utils/ApiClient';

jest.mock('../src/utils/ApiClient', () => ({ __esModule: true, default: { get: jest.fn() } }));

describe('product lookup api', () => {
  beforeEach(() => (apiClient.get as jest.Mock).mockClear());

  it('sends the scanned code as an encoded query parameter, so a part number with a slash is safe', () => {
    lookupProductsByCode('370V/GRO 47122');
    expect(apiClient.get).toHaveBeenCalledWith('/mobile/products/lookup?searchTerm=370V%2FGRO%2047122');
  });
});

describe('lookupProductsByCode saga', () => {
  it('hands the products the code identifies to the screen', () => {
    const callback = jest.fn();
    const saga = lookupProductsByCodeSaga(lookupProductsByCodeAction('370V/GRO 47122', callback));
    expect(saga.next().value).toEqual(call(api.lookupProductsByCode, '370V/GRO 47122'));
    const products = [{ id: 'p1' }, { id: 'p2' }];
    expect(saga.next({ data: products }).value).toEqual(call(callback, { data: products }));
  });

  it('answers an empty list when the code identifies no product', () => {
    const callback = jest.fn();
    const saga = lookupProductsByCodeSaga(lookupProductsByCodeAction('UNKNOWN', callback));
    saga.next();
    expect(saga.next({ data: [] }).value).toEqual(call(callback, { data: [] }));
  });

  it('hands the error to the screen, so it is never left waiting', () => {
    const callback = jest.fn();
    const saga = lookupProductsByCodeSaga(lookupProductsByCodeAction('ABC', callback));
    saga.next();
    expect(saga.throw({ message: 'Network Error' }).value).toEqual(
      call(callback, { error: true, errorMessage: 'Network Error' })
    );
  });
});
