import { ReplenishmentTaskStatus } from '../types/replenishment';
import apiClient from '../utils/ApiClient';

export const OPEN_TASK_STATUSES = [ReplenishmentTaskStatus.PENDING, ReplenishmentTaskStatus.PICKING];

export const ALL_TASK_STATUSES = Object.values(ReplenishmentTaskStatus);

/** Activity code of the locations set aside for bin replenishment, e.g. the staging lanes replenishment is dropped in */
export const BIN_REPLENISHMENT_ACTIVITY = 'BIN_REPLENISHMENT';

/** Status of a list whose tasks are all picked, with picks waiting in containers to be staged */
export const LIST_STATUS_PICKED = 'PICKED';

/**
 * The lists still to work on: with tasks to pick (PENDING or PICKING), or with picks to stage (PICKED). A list with
 * neither is staged and ready for putaway, so it is not returned.
 */
export function getReplenishmentListsApi(facilityId: string) {
  return apiClient.get(`/facilities/${facilityId}/replenishments?status=PENDING&status=PICKING&status=PICKED`);
}

/**
 * All the results of a paged endpoint (data, totalCount; max defaults to 100 on the server), fetched page by page.
 * Throws when a page comes back empty before totalCount is reached, rather than returning part of the results.
 */
export async function fetchAllPages(endpoint: string) {
  const response = await apiClient.get(endpoint);
  if (!response?.data) {
    return response;
  }
  const data = [...response.data];
  const separator = endpoint.includes('?') ? '&' : '?';
  while (data.length < response.totalCount) {
    const page = await apiClient.get(`${endpoint}${separator}offset=${data.length}`);
    if (!page?.data?.length) {
      throw new Error('Failed to load all replenishment tasks. Please try again.');
    }
    data.push(...page.data);
  }
  return { ...response, data };
}

/**
 * The tasks of a replenishment list, or of all the facility's lists when no order is given. All of them: callers
 * decide from the whole set whether a list is picked or which containers to stage.
 */
export function getReplenishmentTasksApi(
  facilityId: string,
  orderId?: string,
  statuses: ReplenishmentTaskStatus[] = OPEN_TASK_STATUSES
) {
  const params = [...(orderId ? [`orderId=${orderId}`] : []), ...statuses.map((status) => `status=${status}`)];
  return fetchAllPages(`/facilities/${facilityId}/replenishment-tasks?${params.join('&')}`);
}

export function getReplenishmentTaskByIdApi(facilityId: string, taskId: string) {
  return apiClient.get(`/facilities/${facilityId}/replenishment-tasks/${taskId}`);
}

/** Mirrors PickTaskActionParams of the outbound pick-tasks API */
export type ReplenishmentTaskActionParams =
  | {
      action: 'start';
      assigneeId: string;
    }
  | {
      action: 'pick';
      replenishmentContainerId: string;
      pickedById: string;
    }
  | {
      action: 'short-pick';
      replenishmentContainerId: string | null;
      quantityPicked: number;
      pickedById: string;
      reasonCode?: { name: string };
    };

export function patchReplenishmentTaskApi(facilityId: string, taskId: string, params: ReplenishmentTaskActionParams) {
  return apiClient.patch(`/facilities/${facilityId}/replenishment-tasks/${taskId}`, params);
}

/** Mirrors PickTaskDropParams of the outbound pick-tasks API */
export type ReplenishmentContainerDropParams = {
  action: 'drop';
  stagingLocationId: string;
  stagedById: string;
};

/** Stages the picks of a container in a staging location; responds with the tasks staged */
export function dropReplenishmentContainerApi(
  facilityId: string,
  replenishmentContainerId: string,
  params: ReplenishmentContainerDropParams
) {
  return apiClient.patch(
    `/facilities/${facilityId}/replenishment-tasks/containers/${replenishmentContainerId}`,
    params
  );
}
