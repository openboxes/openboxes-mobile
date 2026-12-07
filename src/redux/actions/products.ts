export const GET_PRODUCTS_REQUEST = 'GET_PRODUCTS_REQUEST';
export const GET_PRODUCTS_REQUEST_SUCCESS = 'GET_PRODUCTS_REQUEST_SUCCESS';
export const GET_PRODUCTS_REQUEST_FAIL = 'GET_PRODUCTS_REQUEST_FAIL';

export const SEARCH_PRODUCTS_BY_NAME_REQUEST = 'SEARCH_PRODUCTS_BY_NAME_REQUEST';
export const SEARCH_PRODUCTS_BY_NAME_REQUEST_SUCCESS = 'SEARCH_PRODUCTS_BY_NAME_REQUEST_SUCCESS';
export const SEARCH_PRODUCTS_BY_NAME_REQUEST_FAIL = 'SEARCH_PRODUCTS_BY_NAME_REQUEST_FAIL';

export const SEARCH_PRODUCT_BY_CODE_REQUEST = 'SEARCH_PRODUCT_BY_CODE_REQUEST';
export const SEARCH_PRODUCT_BY_CODE_REQUEST_SUCCESS = 'SEARCH_PRODUCT_BY_CODE_REQUEST_SUCCESS';
export const SEARCH_PRODUCT_BY_CODE_REQUEST_FAIL = 'SEARCH_PRODUCT_BY_CODE_REQUEST_FAIL';

export const SEARCH_PRODUCT_GLOBALY_REQUEST = 'SEARCH_PRODUCT_GLOBALY_REQUEST';
export const SEARCH_PRODUCT_GLOBALY_REQUEST_SUCCESS = 'SEARCH_PRODUCT_GLOBALY_REQUEST_SUCCESS';
export const SEARCH_PRODUCT_GLOBALY_REQUEST_FAIL = 'SEARCH_PRODUCT_GLOBALY_REQUEST_FAIL';

export const SEARCH_PRODUCTS_BY_CATEGORY_REQUEST = 'SEARCH_PRODUCTS_BY_CATEGORY_REQUEST';
export const SEARCH_PRODUCTS_BY_CATEGORY_REQUEST_SUCCESS = 'SEARCH_PRODUCTS_BY_CATEGORY_REQUEST_SUCCESS';
export const SEARCH_PRODUCTS_BY_CATEGORY_REQUEST_FAIL = 'SEARCH_PRODUCTS_BY_CATEGORY_REQUEST_FAIL';

export const GET_PRODUCT_BY_ID_REQUEST = 'GET_PRODUCT_BY_ID_REQUEST';
export const GET_PRODUCT_BY_ID_REQUEST_SUCCESS = 'GET_PRODUCT_BY_ID_REQUEST_SUCCESS';
export const GET_PRODUCT_BY_ID_REQUEST_FAIL = 'GET_PRODUCT_BY_ID_REQUEST_FAIL';

export const PRINT_LABEL_REQUEST = 'PRINT_LABEL_REQUEST';
export const PRINT_LABEL_REQUEST_SUCCESS = 'PRINT_LABEL_REQUEST_SUCCESS';
export const PRINT_LABEL_REQUEST_FAIL = 'PRINT_LABEL_REQUEST_FAIL';

export const STOCK_ADJUSTMENT_REQUEST = 'STOCK_ADJUSTMENT_REQUEST';
export const STOCK_ADJUSTMENT_REQUEST_SUCCESS = 'STOCK_ADJUSTMENT_REQUEST_SUCCESS';

export const SEARCH_BARCODE = 'SEARCH_BARCODE';
export const SEARCH_BARCODE_SUCCESS = 'SEARCH_BARCODE_SUCCESS';

export const GET_SORTATION_DETAILS_BY_BARCODE = 'GET_SORTATION_DETAILS_BY_BARCODE';

export const LOOKUP_PRODUCTS_BY_CODE_REQUEST = 'LOOKUP_PRODUCTS_BY_CODE_REQUEST';

export const UPDATE_PRODUCT_IDENTIFIER_REQUEST = 'UPDATE_PRODUCT_IDENTIFIER_REQUEST';
export const UPDATE_PRODUCT_IDENTIFIER_SUCCESS = 'UPDATE_PRODUCT_IDENTIFIER_SUCCESS';
export const UPDATE_PRODUCT_IDENTIFIER_FAIL = 'UPDATE_PRODUCT_IDENTIFIER_FAIL';

export function getProductsAction(
  callback?: (products: any) => void,
  suppressLoading?: boolean,
  pagination?: { max?: number; offset?: number }
) {
  return {
    type: GET_PRODUCTS_REQUEST,
    payload: { pagination },
    callback,
    suppressLoading
  };
}

export function searchProductsByNameAction(
  name: string,
  callback: (searchedProducts: any) => void,
  suppressLoading?: boolean
) {
  return {
    type: SEARCH_PRODUCTS_BY_NAME_REQUEST,
    payload: { name },
    callback,
    suppressLoading
  };
}
export function searchProductByCodeAction(
  productCode: string,
  callback: (searchedProducts: any) => void,
  suppressLoading?: boolean
) {
  return {
    type: SEARCH_PRODUCT_BY_CODE_REQUEST,
    payload: { productCode },
    callback,
    suppressLoading
  };
}

export function searchProductGloballyAction(
  value: string,
  callback: (searchedProducts: any) => void,
  suppressLoading?: boolean
) {
  return {
    type: SEARCH_PRODUCT_GLOBALY_REQUEST,
    payload: { value },
    callback,
    suppressLoading
  };
}

export function searchProductSByCategoryAction(
  category: any,
  callback: (searchedProducts: any) => void,
  suppressLoading?: boolean
) {
  return {
    type: SEARCH_PRODUCTS_BY_CATEGORY_REQUEST,
    payload: { category },
    callback,
    suppressLoading
  };
}

export function getProductByIdAction(id: any, callback?: (data: any) => void) {
  return {
    type: GET_PRODUCT_BY_ID_REQUEST,
    payload: { id },
    callback
  };
}

export function printLabelAction(data: any, callback?: (data: any) => void) {
  return {
    type: PRINT_LABEL_REQUEST,
    payload: { data },
    callback
  };
}

export function stockAdjustments(data: any, callback?: (data: any) => void) {
  return {
    type: STOCK_ADJUSTMENT_REQUEST,
    payload: { data },
    callback
  };
}

export function searchBarcode(id: any, callback?: (data: any) => void) {
  return {
    type: SEARCH_BARCODE,
    payload: { id },
    callback
  };
}

export function getSortationDetailsByBarcode(barcode: string, callback: (data: any) => void) {
  return {
    type: GET_SORTATION_DETAILS_BY_BARCODE,
    payload: { barcode },
    callback
  };
}

export function updateProductIdentifierAction(
  id: string,
  type: string,
  value: string,
  callback?: (response: any) => void
) {
  return {
    type: UPDATE_PRODUCT_IDENTIFIER_REQUEST,
    payload: { id, type, value },
    callback
  };
}

export function removeProductIdentifierAction(id: string, type: string, callback?: (response: any) => void) {
  return {
    type: UPDATE_PRODUCT_IDENTIFIER_REQUEST,
    payload: { id, type, remove: true },
    callback
  };
}

export function lookupProductsByCodeAction(code: string, callback: (data: any) => void) {
  return {
    type: LOOKUP_PRODUCTS_BY_CODE_REQUEST,
    payload: { code },
    callback
  };
}
