import Location from '../src/data/location/Location';
import Person from '../src/data/picklist/Person';
import { navigate, resetToRoutes } from '../src/NavigationService';
import {
  appendNewTasks,
  countOpenTasks,
  describeReallocatedTasks,
  findNextOpenTaskIndex,
  isTaskAvailableTo,
  mergeUpdatedTasks,
  moveTaskToEnd,
  proceedToNextTask,
  sessionTitle,
  sortTasksByLocation,
  summarizeListTasks,
  tasksCountLabel,
  withSessionTasks
} from '../src/screens/Replenishment/lib';
import { ReplenishmentTask, ReplenishmentTaskStatus } from '../src/types/replenishment';

jest.mock('../src/NavigationService', () => ({ navigate: jest.fn(), resetToRoutes: jest.fn() }));

function task(id: string, locationNumber?: string): ReplenishmentTask {
  return {
    id,
    location: locationNumber ? ({ id: `loc-${id}`, locationNumber, name: locationNumber } as Location) : undefined
  } as ReplenishmentTask;
}

const ids = (tasks: ReplenishmentTask[]) => tasks.map((t) => t.id);

describe('sortTasksByLocation', () => {
  it('orders tasks by location number in natural order', () => {
    const tasks = [task('1', 'A-10-1'), task('2', 'B-1-1'), task('3', 'A-2-1'), task('4', 'a-3-2')];

    expect(ids(sortTasksByLocation(tasks))).toEqual(['3', '4', '1', '2']);
  });

  it('puts tasks without a location last', () => {
    const tasks = [task('1'), task('2', 'B-1-1'), task('3'), task('4', 'A-1-1')];

    expect(ids(sortTasksByLocation(tasks))).toEqual(['4', '2', '1', '3']);
  });

  it('keeps the original order of tasks in the same location', () => {
    const tasks = [task('1', 'A-1-1'), task('2', 'A-0-1'), task('3', 'A-1-1'), task('4', 'A-1-1')];

    expect(ids(sortTasksByLocation(tasks))).toEqual(['2', '1', '3', '4']);
  });

  it('compares digit runs as numbers and ignores case', () => {
    const tasks = [task('1', 'BIN-100'), task('2', 'bin-20'), task('3', 'BIN-3'), task('4', 'BIN-020A')];

    expect(ids(sortTasksByLocation(tasks))).toEqual(['3', '2', '4', '1']);
  });

  it('does not modify the given array', () => {
    const tasks = [task('1', 'B-1-1'), task('2', 'A-1-1')];

    sortTasksByLocation(tasks);

    expect(ids(tasks)).toEqual(['1', '2']);
  });
});

describe('moveTaskToEnd', () => {
  it('moves the task to the end, keeping the order of the others', () => {
    const tasks = [task('1'), task('2'), task('3'), task('4')];

    expect(ids(moveTaskToEnd(tasks, 1))).toEqual(['1', '3', '4', '2']);
  });

  it('leaves the tasks unchanged for the last task or an index out of range', () => {
    const tasks = [task('1'), task('2')];

    expect(ids(moveTaskToEnd(tasks, 1))).toEqual(['1', '2']);
    expect(moveTaskToEnd(tasks, 5)).toBe(tasks);
    expect(moveTaskToEnd(tasks, -1)).toBe(tasks);
  });
});

function taskWith(
  id: string,
  status: ReplenishmentTaskStatus,
  quantityPicked = 0,
  quantityRequired = 10,
  containerNumber?: string
): ReplenishmentTask {
  return {
    id,
    status,
    quantityPicked,
    quantityRequired,
    product: { productCode: `P-${id}` },
    replenishmentContainer: containerNumber ? { id: `c-${containerNumber}`, locationNumber: containerNumber } : null
  } as ReplenishmentTask;
}

const { PENDING, PICKED, STAGED } = ReplenishmentTaskStatus;

describe('findNextOpenTaskIndex', () => {
  it('finds the next task to pick after the given one, wrapping around', () => {
    const tasks = [taskWith('1', PENDING), taskWith('2', PICKED), taskWith('3', PENDING)];

    expect(findNextOpenTaskIndex(tasks, 0)).toBe(2);
    expect(findNextOpenTaskIndex(tasks, 2)).toBe(0);
  });

  it('treats the task just picked as done, its new status not being in the tasks yet', () => {
    const tasks = [taskWith('1', PENDING), taskWith('2', STAGED), taskWith('3', PENDING)];

    expect(findNextOpenTaskIndex(tasks, 2, '3')).toBe(0);
    expect(findNextOpenTaskIndex([taskWith('1', PICKED), taskWith('2', PENDING)], 1, '2')).toBe(-1);
  });

  it('starts from the first task when given -1', () => {
    expect(findNextOpenTaskIndex([taskWith('1', PENDING), taskWith('2', PENDING)], -1)).toBe(0);
  });
});

describe('proceedToNextTask', () => {
  beforeEach(() => {
    (navigate as jest.Mock).mockClear();
    (resetToRoutes as jest.Mock).mockClear();
  });

  it('shows the next task to pick on the details screen', () => {
    const goToTask = jest.fn();
    const tasks = [taskWith('1', PICKED), taskWith('2', PENDING), taskWith('3', PENDING)];

    proceedToNextTask({ tasks, currentTaskIndex: 1, goToTask });

    expect(goToTask).toHaveBeenCalledWith(2);
    expect(navigate).toHaveBeenCalledWith('ReplenishmentPickingLocation');
    expect(resetToRoutes).not.toHaveBeenCalled();
  });

  it('goes back to a skipped task before completing', () => {
    const goToTask = jest.fn();
    const tasks = [taskWith('1', PENDING), taskWith('2', PICKED), taskWith('3', PENDING)];

    proceedToNextTask({ tasks, currentTaskIndex: 2, goToTask });

    expect(goToTask).toHaveBeenCalledWith(0);
  });

  it('shows the completion summary once all picks are done', () => {
    const goToTask = jest.fn();
    const tasks = [taskWith('1', PICKED), taskWith('2', PENDING)];

    proceedToNextTask({ tasks, currentTaskIndex: 1, goToTask });

    expect(goToTask).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(resetToRoutes).toHaveBeenCalledWith([
      { name: 'Drawer', params: { screen: 'Dashboard' } },
      { name: 'ReplenishmentList' },
      { name: 'ReplenishmentSummary' }
    ]);
  });
});

describe('summarizeListTasks', () => {
  it('counts the tasks by outcome and groups the picks to stage by container', () => {
    const summary = summarizeListTasks([
      taskWith('1', PICKED, 10, 10, 'OUT-0001'),
      taskWith('2', PICKED, 4, 10, 'OUT-0002'),
      taskWith('3', PICKED, 0, 10),
      taskWith('4', PICKED, 10, 10, 'OUT-0001'),
      taskWith('5', PENDING),
      taskWith('6', STAGED, 10, 10, 'OUT-0003')
    ]);

    expect(summary).toMatchObject({ total: 6, completed: 3, partial: 1, notPicked: 1, open: 1 });
    expect(summary.containersToStage.map(({ container }) => container.locationNumber)).toEqual([
      'OUT-0001',
      'OUT-0002'
    ]);
    expect(summary.containersToStage[0].tasks.map((t) => t.id)).toEqual(['1', '4']);
  });

  it('has nothing to stage when nothing was put in a container', () => {
    expect(summarizeListTasks([taskWith('1', PICKED, 0, 10)]).containersToStage).toEqual([]);
  });
});

describe('mergeUpdatedTasks', () => {
  it('takes the tasks the server returned, in the session order, without adding others', () => {
    const merged = mergeUpdatedTasks(
      [taskWith('1', PICKED, 10, 10, 'OUT-0001'), taskWith('2', PICKED, 10, 10, 'OUT-0002')],
      [taskWith('1', STAGED, 10, 10, 'OUT-0001'), taskWith('9', STAGED, 10, 10, 'OUT-0009')]
    );
    expect(merged.map((t) => [t.id, t.status])).toEqual([
      ['1', STAGED],
      ['2', PICKED]
    ]);
  });

  it('no longer offers a staged container for staging, only the others', () => {
    const merged = mergeUpdatedTasks(
      [taskWith('1', PICKED, 10, 10, 'OUT-0001'), taskWith('2', PICKED, 10, 10, 'OUT-0002')],
      [taskWith('1', STAGED, 10, 10, 'OUT-0001')]
    );
    expect(summarizeListTasks(merged).containersToStage.map(({ container }) => container.locationNumber)).toEqual([
      'OUT-0002'
    ]);
  });
});

describe('appendNewTasks', () => {
  it('keeps the session tasks and appends the new ones in location order', () => {
    const tasks = [task('1', 'B-1-1'), task('2', 'A-1-1')];
    const loaded = [task('2', 'A-1-1'), task('4', 'C-1-1'), task('3', 'A-11-1')];

    expect(appendNewTasks(tasks, loaded).map((t) => t.id)).toEqual(['1', '2', '3', '4']);
  });

  it('changes nothing when nothing is new', () => {
    const tasks = [task('1', 'B-1-1')];

    expect(appendNewTasks(tasks, [task('1', 'B-1-1')])).toEqual(tasks);
  });
});

describe('describeReallocatedTasks', () => {
  const reallocated = (id: string, quantityRequired: number, locationNumber: string) =>
    ({ ...task(id, locationNumber), quantityRequired } as ReplenishmentTask);

  it('says how much more to pick and where', () => {
    expect(describeReallocatedTasks([reallocated('1', 3, 'A-11-1')])).toBe('3 more to pick from A-11-1');
    expect(
      describeReallocatedTasks([
        reallocated('1', 3, 'A-11-1'),
        reallocated('2', 2, 'B-2-1'),
        reallocated('3', 1, 'C-5-1')
      ])
    ).toBe('3 more to pick from A-11-1, 2 from B-2-1 and 1 from C-5-1');
  });
});

describe('tasksCountLabel', () => {
  it('shows all the tasks before any is done', () => {
    expect(tasksCountLabel({ tasksCount: 5, openTasksCount: 5 })).toBe('5');
  });

  it('shows the tasks left once some are done', () => {
    expect(tasksCountLabel({ tasksCount: 5, openTasksCount: 2 })).toBe('2 / 5 Left');
  });

  it('shows all the tasks when none is left to pick', () => {
    expect(tasksCountLabel({ tasksCount: 5, openTasksCount: 0 })).toBe('5');
  });
});

describe('countOpenTasks', () => {
  it('sums the open tasks and counts only the lists that have some', () => {
    expect(countOpenTasks([{ openTasksCount: 2 }, { openTasksCount: 0 }, { openTasksCount: 3 }])).toEqual({
      tasks: 5,
      lists: 2
    });
  });

  it('is zero without lists', () => {
    expect(countOpenTasks([])).toEqual({ tasks: 0, lists: 0 });
  });
});

describe('sessionTitle', () => {
  const withOrder = (id: string, orderNumber: string) => ({ ...task(id), orderNumber } as ReplenishmentTask);

  it('is the number of the list being worked on', () => {
    expect(sessionTitle({ orderNumber: 'R-1' }, [withOrder('a', 'R-2')])).toBe('R-1');
  });

  it('lists the numbers of the lists the tasks of a sequential session come from, once each', () => {
    expect(sessionTitle(undefined, [withOrder('a', 'R-2'), withOrder('b', 'R-1'), withOrder('c', 'R-2')])).toBe(
      'R-2, R-1'
    );
  });

  it('is undefined without list or tasks', () => {
    expect(sessionTitle(undefined, [])).toBeUndefined();
  });
});

describe('isTaskAvailableTo', () => {
  const assignedTo = (userId: string) => ({ ...task('t'), assignee: { id: userId } as Person });

  it('is available when nobody started the task', () => {
    expect(isTaskAvailableTo(task('t'), 'me')).toBe(true);
    expect(isTaskAvailableTo({ ...task('t'), assignee: null }, 'me')).toBe(true);
  });

  it('is available when the task is assigned to the picker', () => {
    expect(isTaskAvailableTo(assignedTo('me'), 'me')).toBe(true);
  });

  it('is not available when the task is assigned to someone else', () => {
    expect(isTaskAvailableTo(assignedTo('other'), 'me')).toBe(false);
    expect(isTaskAvailableTo(assignedTo('other'), undefined)).toBe(false);
  });
});

describe('withSessionTasks', () => {
  it('keeps the loaded tasks and adds the session tasks they do not include', () => {
    const loaded = { ...task('a'), status: ReplenishmentTaskStatus.PICKED };
    const stale = { ...task('a'), status: ReplenishmentTaskStatus.PICKING };
    const result = withSessionTasks([loaded], [stale, task('b')]);
    expect(ids(result)).toEqual(['a', 'b']);
    expect(result[0].status).toBe(ReplenishmentTaskStatus.PICKED);
  });

  it('returns the session tasks when the list was completed and nothing is loaded', () => {
    expect(ids(withSessionTasks([], [task('a'), task('b')]))).toEqual(['a', 'b']);
  });
});
