import apiClient from '../src/utils/ApiClient';
import { fetchAllPages, getReplenishmentTasksApi } from '../src/apis/replenishment';

jest.mock('../src/utils/ApiClient', () => ({ __esModule: true, default: { get: jest.fn() } }));

const get = apiClient.get as jest.Mock;
const tasks = (from: number, count: number) => Array.from({ length: count }, (_, i) => ({ id: `t${from + i}` }));

describe('fetchAllPages', () => {
  beforeEach(() => get.mockReset());

  it('returns a single page as it is', async () => {
    get.mockResolvedValueOnce({ data: tasks(0, 3), totalCount: 3 });
    const response = await fetchAllPages('/tasks?status=PENDING');
    expect(response.data).toHaveLength(3);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('fetches the pages after the first until totalCount is reached', async () => {
    get
      .mockResolvedValueOnce({ data: tasks(0, 100), totalCount: 250 })
      .mockResolvedValueOnce({ data: tasks(100, 100), totalCount: 250 })
      .mockResolvedValueOnce({ data: tasks(200, 50), totalCount: 250 });
    const response = await fetchAllPages('/tasks?status=PENDING');
    expect(response.data.map((t: any) => t.id)).toEqual(tasks(0, 250).map((t) => t.id));
    expect(get.mock.calls.map((call) => call[0])).toEqual([
      '/tasks?status=PENDING',
      '/tasks?status=PENDING&offset=100',
      '/tasks?status=PENDING&offset=200'
    ]);
  });

  it('fails rather than returning part of the tasks when a page comes back empty', async () => {
    get.mockResolvedValueOnce({ data: tasks(0, 100), totalCount: 150 }).mockResolvedValueOnce({ data: [] });
    await expect(fetchAllPages('/tasks')).rejects.toThrow('Failed to load all replenishment tasks');
  });

  it('passes a response without data through', async () => {
    get.mockResolvedValueOnce({ errorMessage: 'x' });
    expect(await fetchAllPages('/tasks')).toEqual({ errorMessage: 'x' });
  });
});

describe('getReplenishmentTasksApi', () => {
  beforeEach(() => get.mockReset());

  it('asks for the tasks of the list in the given statuses', async () => {
    get.mockResolvedValueOnce({ data: [], totalCount: 0 });
    await getReplenishmentTasksApi('dc', 'order1');
    expect(get).toHaveBeenCalledWith('/facilities/dc/replenishment-tasks?orderId=order1&status=PENDING&status=PICKING');
  });
});
