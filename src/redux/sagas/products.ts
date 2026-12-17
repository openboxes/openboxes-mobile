import { call, put, select, takeEvery, takeLatest } from 'redux-saga/effects';
import {
  GET_PRODUCT_BY_ID_REQUEST,
  GET_PRODUCT_BY_ID_REQUEST_SUCCESS,
  GET_PRODUCTS_REQUEST,
  GET_PRODUCTS_REQUEST_SUCCESS,
  GET_SORTATION_DETAILS_BY_BARCODE,
  LOOKUP_PRODUCTS_BY_CODE_REQUEST,
  PRINT_LABEL_REQUEST,
  PRINT_LABEL_REQUEST_SUCCESS,
  SEARCH_BARCODE,
  SEARCH_BARCODE_SUCCESS,
  SEARCH_PRODUCT_BY_CODE_REQUEST,
  SEARCH_PRODUCT_BY_CODE_REQUEST_SUCCESS,
  SEARCH_PRODUCT_GLOBALY_REQUEST,
  SEARCH_PRODUCT_GLOBALY_REQUEST_SUCCESS,
  SEARCH_PRODUCTS_BY_CATEGORY_REQUEST,
  SEARCH_PRODUCTS_BY_CATEGORY_REQUEST_SUCCESS,
  SEARCH_PRODUCTS_BY_NAME_REQUEST,
  SEARCH_PRODUCTS_BY_NAME_REQUEST_SUCCESS,
  STOCK_ADJUSTMENT_REQUEST,
  STOCK_ADJUSTMENT_REQUEST_SUCCESS,
  UPDATE_PRODUCT_IDENTIFIER_REQUEST,
  UPDATE_PRODUCT_IDENTIFIER_SUCCESS
} from '../actions/products';

import * as api from '../../apis';
import { hideScreenLoading, showScreenLoading } from '../actions/main';
import { userLocation } from '../selectors/auth';

function* getProducts(action: any) {
  try {
    if (!action.suppressLoading) {
      yield put(showScreenLoading('Loading..'));
    }
    const response = yield call(api.getProducts, action.payload?.pagination);
    yield put({
      type: GET_PRODUCTS_REQUEST_SUCCESS,
      payload: response.data
    });
    yield action.callback(response.data);
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
  } catch (error) {
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
    if (error.code != 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* searchProductsByName(action: any) {
  try {
    if (!action.suppressLoading) {
      yield put(showScreenLoading('Please wait...'));
    }
    const data = yield call(api.searchProductsByName, action.payload.name);
    yield put({
      type: SEARCH_PRODUCTS_BY_NAME_REQUEST_SUCCESS,
      payload: data
    });
    yield action.callback(data);
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
  } catch (error) {
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
    if (error.code !== 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* searchProductByCode(action: any) {
  try {
    if (!action.suppressLoading) {
      yield put(showScreenLoading('Please wait...'));
    }
    const data = yield call(api.searchProductByCode, action.payload.productCode);
    yield put({
      type: SEARCH_PRODUCT_BY_CODE_REQUEST_SUCCESS,
      payload: data
    });
    yield action.callback(data);
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
  } catch (error) {
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
    if (error.code != 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* searchProductGlobally(action: any) {
  try {
    if (!action.suppressLoading) {
      yield put(showScreenLoading('Fetching Products..'));
    }
    const data = yield call(api.searchProductGlobally, action.payload.value);
    yield put({
      type: SEARCH_PRODUCT_GLOBALY_REQUEST_SUCCESS,
      payload: data
    });
    yield action.callback(data);
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
  } catch (error) {
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
    if (error.code != 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* searchProductsByCategory(action: any) {
  try {
    if (!action.suppressLoading) {
      yield put(showScreenLoading('Searching..'));
    }
    const data = yield call(api.searchProductsByCategory, action.payload.category);
    yield put({
      type: SEARCH_PRODUCTS_BY_CATEGORY_REQUEST_SUCCESS,
      payload: data
    });
    yield action.callback(data);
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
  } catch (error) {
    if (!action.suppressLoading) {
      yield put(hideScreenLoading());
    }
    if (error.code != 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* searchBarcode(action: any) {
  try {
    yield showScreenLoading('Searching');
    const response = yield call(api.searchBarcode, action.payload.id);
    yield put({
      type: SEARCH_BARCODE_SUCCESS,
      payload: response.data
    });
    yield action.callback(response);
    yield put(hideScreenLoading());
  } catch (error) {
    if (error.code != 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* getProductById(action: any) {
  try {
    const response = yield call(api.getProductById, action.payload.id);
    yield put({
      type: GET_PRODUCT_BY_ID_REQUEST_SUCCESS,
      payload: response.data
    });
    yield action.callback(response.data);
  } catch (error) {
    if (error.code != 401) {
      yield action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  }
}

function* printLabel(action: any) {
  try {
    yield put(showScreenLoading('Loading...'));
    const response = yield call(api.printLabel, action.payload.data);
    yield put({
      type: PRINT_LABEL_REQUEST_SUCCESS,
      payload: response
    });
    if (action.callback) {
      yield action.callback(response);
    }
    yield put(hideScreenLoading());
  } catch (e) {
    yield put(hideScreenLoading());
    if (action.callback) {
      yield action.callback({
        error: true,
        errorMessage: e.message
      });
    }
  }
}

function* stockAdjustments(action: any) {
  try {
    const response = yield call(api.stockAdjustments, action.payload.data);
    yield put({
      type: STOCK_ADJUSTMENT_REQUEST_SUCCESS,
      payload: response
    });
    yield action.callback(response);
  } catch (e) {
    yield action.callback({
      error: true,
      errorMessage: e.message
    });
  }
}

function* getSortationDetailsSaga(action: any) {
  try {
    const productResponse: any = yield call(api.getProductByBarcode, action.payload.barcode);
    const product = productResponse?.data;

    const location = yield select(userLocation);
    if (!location?.id) {
      return;
    }

    const tasksResponse: any = yield call(api.getPutawayTasks, location.id, product.id);
    const tasks = tasksResponse?.data ?? [];

    if (tasks.length === 0) {
      yield action.callback({
        error: true,
        errorMessage: 'Product found but there is not putaway task for it'
      });
      return;
    }

    yield action.callback({ product, tasks });
  } catch (error: any) {
    yield action.callback({
      error: true,
      // The API returns a 500 status code when the product is not found
      productNotFound: error?.code === 500,
      errorMessage: error.message
    });
  }
}

export function* updateProductIdentifierSaga(action: any) {
  try {
    const { id, type, value, remove } = action.payload;
    yield put(showScreenLoading(remove ? 'Removing...' : 'Saving...'));
    const response = remove
      ? yield call(api.removeProductIdentifier, id, type)
      : yield call(api.updateProductIdentifier, id, type, value);
    yield put({
      type: UPDATE_PRODUCT_IDENTIFIER_SUCCESS,
      payload: response.data
    });
    if (action.callback) action.callback(response.data);
  } catch (error: any) {
    if (action.callback) {
      action.callback({
        error: true,
        errorMessage: error.message
      });
    }
  } finally {
    yield put(hideScreenLoading());
  }
}

export function* lookupProductsByCode(action: any) {
  try {
    const response = yield call(api.lookupProductsByCode, action.payload.code);
    yield call(action.callback, { data: response?.data ?? [] });
  } catch (error: any) {
    // Always answer, so a screen waiting for the lookup is never left waiting (a 401 also navigates to Login)
    yield call(action.callback, {
      error: true,
      errorMessage: error?.message
    });
  }
}

export default function* watcher() {
  yield takeLatest(GET_PRODUCTS_REQUEST, getProducts);
  yield takeLatest(SEARCH_PRODUCTS_BY_NAME_REQUEST, searchProductsByName);
  yield takeLatest(SEARCH_PRODUCT_BY_CODE_REQUEST, searchProductByCode);
  yield takeLatest(SEARCH_PRODUCT_GLOBALY_REQUEST, searchProductGlobally);
  yield takeLatest(SEARCH_PRODUCTS_BY_CATEGORY_REQUEST, searchProductsByCategory);
  yield takeLatest(GET_PRODUCT_BY_ID_REQUEST, getProductById);
  yield takeLatest(PRINT_LABEL_REQUEST, printLabel);
  yield takeLatest(STOCK_ADJUSTMENT_REQUEST, stockAdjustments);
  yield takeLatest(SEARCH_BARCODE, searchBarcode);
  yield takeLatest(GET_SORTATION_DETAILS_BY_BARCODE, getSortationDetailsSaga);
  yield takeLatest(UPDATE_PRODUCT_IDENTIFIER_REQUEST, updateProductIdentifierSaga);
  yield takeEvery(LOOKUP_PRODUCTS_BY_CODE_REQUEST, lookupProductsByCode);
}
