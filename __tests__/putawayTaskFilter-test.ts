import { filterPutawayTasks } from '../src/screens/SortationPutaway/putawayTaskFilter';
import { SortationTask } from '../src/types/sortation';

const task = (id: string, productId: string, productCode: string) =>
  ({ id, inventoryItem: { product: { id: productId, productCode } } } as unknown as SortationTask);

const tasks = [
  task('t1', 'p2', 'prod2'),
  task('t2', 'p22', 'prod22'),
  task('t3', 'p9', 'OTHER'),
  task('t4', 'p2', 'prod2')
];
const ids = (list: SortationTask[]) => list.map((t) => t.id);

describe('filterPutawayTasks', () => {
  it('keeps the tasks of every product a scan matched, and nothing else', () => {
    expect(ids(filterPutawayTasks(tasks, '0123456789', ['p2', 'p9']))).toEqual(['t1', 't3', 't4']);
  });

  it('does not let a matched code pull in tasks whose code merely contains it', () => {
    expect(ids(filterPutawayTasks(tasks, 'prod2', ['p2']))).toEqual(['t1', 't4']);
  });

  it('matches the typed term against product codes, ignoring case', () => {
    expect(ids(filterPutawayTasks(tasks, ' PROD2 ', null))).toEqual(['t1', 't2', 't4']);
  });

  it('returns all tasks for a blank term', () => {
    expect(filterPutawayTasks(tasks, '  ', null)).toHaveLength(4);
  });

  it('returns no tasks when there are none', () => {
    expect(filterPutawayTasks(undefined, 'x', ['p2'])).toEqual([]);
  });
});
