import { BIN_REPLENISHMENT_ACTIVITY } from '../../apis/replenishment';
import Location from '../../data/location/Location';
import Product from '../../data/product/Product';
import { searchDestinationBinsAction, searchProductOrLocationAction } from '../../redux/actions/createTransfer';
import { searchInternalLocations } from '../../redux/actions/locations';
import { searchProductGloballyAction } from '../../redux/actions/products';

export type SearchResult = {
  id: string;
  label: string;
  subtitle: string;
  value: string;
};

type SearchCallback = (result: { results?: SearchResult[]; error?: string }) => void;

export type SearchProvider = {
  title: string;
  placeholder: string;
  inputLabel: string;
  createAction: (term: string, callback: SearchCallback) => { type: string; [key: string]: any };
};

type SearchResponse<T> = {
  error?: boolean;
  errorMessage?: string;
  data?: T[];
};

function createProductAction(term: string, callback: SearchCallback) {
  return searchProductGloballyAction(
    term,
    (response: SearchResponse<Product>) => {
      if (response?.error) {
        callback({ error: response.errorMessage || 'Failed to search products.' });
        return;
      }

      callback({
        results: (response?.data || []).map((item) => ({
          id: item.id,
          label: item.productCode || item.name,
          subtitle: item.name,
          value: item.productCode
        }))
      });
    },
    true
  );
}

function locationToSearchResult(item: Location): SearchResult {
  return {
    id: item.id,
    label: item.locationNumber || item.name,
    subtitle: item.name,
    value: item.locationNumber
  };
}

function handleLocationSearchResponse(
  response: SearchResponse<Location>,
  callback: SearchCallback,
  failureMessage: string
) {
  if (response?.error) {
    callback({ error: response.errorMessage || failureMessage });
    return;
  }
  callback({ results: (response?.data || []).map(locationToSearchResult) });
}

function createLocationAction(term: string, callback: SearchCallback) {
  return searchInternalLocations(
    term,
    null,
    (response: SearchResponse<Location>) =>
      handleLocationSearchResponse(response, callback, 'Failed to search locations.'),
    true
  );
}

// Employee locations have no barcode and belong to one picker, so they stay out of the picker's search.
function createOutboundContainerAction(term: string, callback: SearchCallback) {
  return searchInternalLocations(
    term,
    { activityCodes: 'OUTBOUND_CONTAINER', ignoreActivityCodes: 'EMPLOYEE_LOCATION' },
    (response: SearchResponse<Location>) =>
      handleLocationSearchResponse(response, callback, 'Failed to search containers.'),
    true
  );
}

/** Only the staging lanes set aside for bin replenishment */
function createReplenishmentStagingLocationAction(term: string, callback: SearchCallback) {
  return searchInternalLocations(
    term,
    { activityCodes: BIN_REPLENISHMENT_ACTIVITY },
    (response: SearchResponse<Location>) =>
      handleLocationSearchResponse(response, callback, 'Failed to search staging locations.'),
    true
  );
}

function createProductOrLocationAction(term: string, callback: SearchCallback) {
  return searchProductOrLocationAction(
    term,
    (response: { products?: Product[]; locations?: Location[]; error?: boolean; errorMessage?: string }) => {
      if (response?.error) {
        callback({ error: response.errorMessage || 'Failed to search.' });
        return;
      }

      const productResults: SearchResult[] = (response?.products || []).map((item) => ({
        id: `product:${item.id}`,
        label: item.productCode || item.name,
        subtitle: `Product · ${item.name}`,
        value: item.productCode
      }));

      const locationResults: SearchResult[] = (response?.locations || []).map((item) => ({
        id: `location:${item.id}`,
        label: item.locationNumber || item.name,
        subtitle: `Bin · ${item.name}`,
        value: item.locationNumber
      }));

      callback({ results: [...productResults, ...locationResults] });
    },
    true
  );
}

function createDestinationBinAction(term: string, callback: SearchCallback) {
  return searchDestinationBinsAction(
    term,
    (response: SearchResponse<Location>) =>
      handleLocationSearchResponse(response, callback, 'Failed to search destination bins.'),
    true
  );
}

export const searchProviders = {
  product: {
    title: 'Search Product',
    placeholder: 'Search by name or code...',
    inputLabel: 'Product',
    createAction: createProductAction
  },
  location: {
    title: 'Search Location',
    placeholder: 'Search by name or number...',
    inputLabel: 'Location',
    createAction: createLocationAction
  },
  container: {
    title: 'Search Container',
    placeholder: 'Search by name or number...',
    inputLabel: 'Container ID',
    createAction: createLocationAction
  },
  outboundContainer: {
    title: 'Search Outbound Container',
    placeholder: 'Search by name or number...',
    inputLabel: 'Outbound Container',
    createAction: createOutboundContainerAction
  },
  destinationBin: {
    title: 'Search Destination Bin',
    placeholder: 'Search by name or number...',
    inputLabel: 'Destination Bin',
    createAction: createDestinationBinAction
  },
  replenishmentStagingLocation: {
    title: 'Search Staging Location',
    placeholder: 'Search by name or number...',
    inputLabel: 'Staging Location',
    createAction: createReplenishmentStagingLocationAction
  },
  productOrLocation: {
    title: 'Search Product or Bin',
    placeholder: 'Product or bin code...',
    inputLabel: 'Product or Bin',
    createAction: createProductOrLocationAction
  }
};

export type SearchType = keyof typeof searchProviders;
