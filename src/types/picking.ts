import { Container } from '../data/container/Shipment';
import Location from '../data/location/Location';
import InventoryItem from '../data/picklist/InventoryItem';
import Person from '../data/picklist/Person';
import Product from '../data/product/Product';

export type ReasonCode = {
  id: string;
  name: string;
};

export enum DeliveryTypeCode {
  PICK_UP = 'PICK_UP',
  LOCAL_DELIVERY = 'LOCAL_DELIVERY',
  SERVICE = 'SERVICE',
  WILL_CALL = 'WILL_CALL',
  STOCK_TRANSFER_IBT = 'STOCK_TRANSFER_IBT',
  SHIP_TO = 'SHIP_TO',
  VENDOR_RETURN = 'VENDOR_RETURN',
  DEFAULT = 'DEFAULT'
}

export enum OrderPickStatusCode {
  NOT_PICKED = 'NOT_PICKED',
  PARTIALLY_PICKED = 'PARTIALLY_PICKED',
  PICKED = 'PICKED'
}

export enum PickTaskStatus {
  PENDING = 'PENDING',
  PICKING = 'PICKING',
  PICKED = 'PICKED',
  STAGED = 'STAGED'
}

export type DestinationAddress = {
  address: string;
  address2?: string | null;
  city?: string | null;
  stateOrProvince?: string | null;
  postalCode?: string | null;
  country?: string | null;
  description?: string | null;
};

export type HandlingRequirements = {
  holdUntilComplete?: boolean;
  coldChain?: boolean;
  controlledSubstance?: boolean;
  hazardousMaterial?: boolean;
  reconditioned?: boolean;
};

export type OrderComment = {
  id: string;
  comment: string;
  dateCreated?: string | null;
  sender?: string | null;
};

export type StagingLocationTaskCount = {
  location: Location;
  taskCount: number;
};

export type PickTask = {
  id: string;
  identifier: string;

  requisitionId?: string;
  requisitionItemId?: string;
  requisitionNumber?: string;
  requisitionStatus?: string;
  requisitionType?: string;
  destination?: string;
  destinationLocationType?: string;
  destinationAddress?: DestinationAddress | null;

  deliveryTypeCode?: DeliveryTypeCode;

  facility?: Location;
  location?: Location;
  outboundContainer?: Container | null;
  /** true when the container was created on behalf of the picker rather than scanned */
  employeeLocation?: boolean;
  /** true when the facility lets the picker skip the outbound container scan */
  outboundContainerBypassAllowed?: boolean;
  /** Only set for a PICKED-only search: the picked stock is no longer in the bin the task names */
  hasStockIssue?: boolean | null;
  stagingLocation?: Location | null;
  comments?: OrderComment[];
  handlingRequirements?: HandlingRequirements | null;

  product: Product;
  inventoryItem: InventoryItem;

  quantityRequired: number;
  quantityPicked: number;

  requestedBy?: string | null;
  assignee?: Person | null;
  pickedBy?: Person | null;
  stagedBy?: Person | null;

  priority?: number;
  reasonCode?: string | null;
  status: PickTaskStatus;

  /** Progress of the whole order, counting lines this status filtered response leaves out */
  orderTotalTaskCount?: number | null;
  orderOpenTaskCount?: number | null;
  orderPickStatusCode?: OrderPickStatusCode | null;
  /** Where the staged lines of this order sit, most lines first */
  orderStagedLocations?: StagingLocationTaskCount[] | null;

  dateRequested?: string | null;
  dateAssigned?: string | null;
  dateStarted?: string | null;
  datePicked?: string | null;
  dateStaged?: string | null;
  dateCreated: string;
  lastUpdated: string;
};

export type DeliveryType = {
  priority: number;
  label: string;
  code: DeliveryTypeCode;
};

// A single open order in the Discrete Picking list, derived by grouping open pick
// tasks that share a requisition.
export type DiscretePickingOrder = {
  requisitionId: string;
  requisitionNumber?: string;
  destination?: string;
  destinationLocationType?: string;
  deliveryTypeCode?: DeliveryTypeCode;
  assignee?: Person | null;
  /** requisition.priority (lower = higher priority) */
  priority?: number;
  /** total number of pick tasks (line items) in this order */
  taskCount: number;
  /** number of pick tasks (line items) still left to pick */
  openTaskCount: number;
  /** true when at least one line of this order has already been started or picked */
  inProgress: boolean;
  comments: OrderComment[];
  handlingRequirements: HandlingRequirements;
  /** lowercased blob of order number, destination, product names and product codes for search */
  searchIndex: string;
};

export type DeliveryTypeOrderCount = {
  deliveryTypeCode: DeliveryTypeCode;
  availableCount: number;
  totalCount: number;
};

export type AvailableItem = {
  'inventoryItem.id': string | null;
  'product.name': string | null;
  product: Product;
  productCode: string | null;
  lotNumber: string | null;
  expirationDate: string | null;
  'binLocation.id': string | null;
  'binLocation.name': string | null;
  binLocation: Location | null;
  quantityAvailable: number;
  quantityOnHand: number;
  status: string;
  pickedRequisitionNumbers: string;
};

export type PicklistItem = {
  id: string;
  status: string | null;
  'requisitionItem.id': string | null;
  'inventoryItem.id': string | null;
  'binLocation.id': string | null;
  'binLocation.name': string | null;
  'binLocation.zoneName': string | null;
  'binLocation.locationNumber': string | null;
  quantity: number;
  quantityPicked: number;
  quantityToPick: number;
  quantityRemaining: number;
  reasonCode: string | null;
  lotNumber: string | null;
  expirationDate: string | null;
};

export type PickPageItem = {
  'requisitionItem.id': string;
  productCode: string;
  productId: string;
  product: Product;
  quantityRequired: number;
  quantityAllocated: number;
  quantityPicked: number;
  quantityAvailable: number | null;
  quantityRemaining: number;
  availableItems: AvailableItem[];
  picklistItems: PicklistItem[];
  reasonCode: string | null;
  pickStatusCode: string;
  requestStatusCode: string;
};

export type ReallocationItem = AvailableItem & {
  _localId: string;
  id?: string;
  quantityAllocated: string;
  quantityPicked: string;
};

export type ReallocatePicklistItem = {
  inventoryItem: { id: string };
  binLocation: { id: string };
  quantity: number;
};

/** Picked lines of one order sitting in one container — the unit of work on the staging list. */
export type StagingOrderGroup = {
  key: string;
  requisitionId: string;
  requisitionNumber?: string;
  destination?: string;
  destinationLocationType?: string;
  deliveryTypeCode?: DeliveryTypeCode;
  /** Order-wide lines not yet picked, straight from the pick_task view */
  openLineCount: number;
  containerId: string | null;
  containerLabel: string;
  isEmployeeLocation: boolean;
  tasks: PickTask[];
  /** Lines of this order in this container that are waiting to be staged */
  pickedLineCount: number;
  /** Lines of this order picked at all, staged ones included — total minus still-to-pick */
  pickedCumulativeCount: number;
  orderTotalLineCount: number;
  hasStockIssue: boolean;
  comments: OrderComment[];
  handlingRequirements: HandlingRequirements;
  orderStagedLocations: StagingLocationTaskCount[];
  searchIndex: string;
};

export type StagingContainerGroup = {
  containerId: string | null;
  containerLabel: string;
  isEmployeeLocation: boolean;
  itemCount: number;
  orders: StagingOrderGroup[];
};

/** One order across every container it was picked into. */
export type StagingOrderRollup = {
  requisitionId: string;
  requisitionNumber?: string;
  destination?: string;
  destinationLocationType?: string;
  deliveryTypeCode?: DeliveryTypeCode;
  groups: StagingOrderGroup[];
  /** Lines of this order waiting to be staged, across every container */
  pickedLineCount: number;
  /** Lines of this order picked at all, staged ones included — total minus still-to-pick */
  pickedCumulativeCount: number;
  /** Lines of this order already staged, inferred from the three order-wide counts */
  stagedCount: number;
  /** Order-wide lines not yet picked, straight from the pick_task view */
  openLineCount: number;
  orderTotalLineCount: number;
  isSplitAcrossContainers: boolean;
  comments: OrderComment[];
  handlingRequirements: HandlingRequirements;
  orderStagedLocations: StagingLocationTaskCount[];
  searchIndex: string;
};
