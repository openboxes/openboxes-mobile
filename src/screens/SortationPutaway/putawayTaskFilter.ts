import { SortationTask } from '../../types/sortation';

// Filters the putaway task list. A scan that matched several tasks filters by the matched product ids,
// so every matching task stays listed; otherwise the typed term is matched against product codes.
export function filterPutawayTasks(
  tasks: SortationTask[] | undefined,
  searchTerm: string,
  scanProductIds: string[] | null
): SortationTask[] {
  if (!tasks) {
    return [];
  }
  if (scanProductIds) {
    return tasks.filter((task) => {
      const productId = task.inventoryItem?.product?.id;
      return !!productId && scanProductIds.includes(productId);
    });
  }
  const term = searchTerm.toLowerCase().trim();
  if (!term) {
    return tasks;
  }
  return tasks.filter((task) => {
    const productCode = task.inventoryItem?.product?.productCode?.toLowerCase() || '';
    return productCode.includes(term);
  });
}
