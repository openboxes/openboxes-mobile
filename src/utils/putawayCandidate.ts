/**
 * Identifies a putaway candidate. The preset destination is part of it: a bin replenishment staging lane offers one
 * candidate per bin its stock was staged for (and one without a destination for stock no list accounts for), all of
 * the same location, lot and product.
 */
export function putawayCandidateKey(source: any): string {
  return [
    source?.['currentLocation.id'],
    source?.['inventoryItem.id'],
    source?.['product.id'],
    source?.['putawayLocation.id'] ?? ''
  ].join(':');
}
