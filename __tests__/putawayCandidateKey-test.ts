import {
  GET_PUTAWAY_CANDIDATES_REQUEST_SUCCESS,
  setPutawayCandidateRemainingQuantity
} from '../src/redux/actions/putaways';
import reducer from '../src/redux/reducers/putawayReducer';
import { putawayCandidateKey } from '../src/utils/putawayCandidate';

// One staging lane, one lot: a candidate per bin it was staged for, and one without a destination
const lane = { 'currentLocation.id': 'lane', 'inventoryItem.id': 'lot', 'product.id': 'product' };
const toDisp2 = { ...lane, 'putawayLocation.id': 'disp2', quantity: 3 };
const toDisp3 = { ...lane, 'putawayLocation.id': 'disp3', quantity: 5 };
const surplus = { ...lane, 'putawayLocation.id': null, quantity: 2 };

describe('putawayCandidateKey', () => {
  it('tells apart the candidates of one lane and lot by their destination', () => {
    const keys = [toDisp2, toDisp3, surplus].map(putawayCandidateKey);
    expect(new Set(keys).size).toBe(3);
  });

  it('is the same for a candidate without a destination whether it is null or missing', () => {
    expect(putawayCandidateKey(surplus)).toBe(putawayCandidateKey(lane));
  });
});

describe('putaway candidate remaining quantities', () => {
  const loaded = reducer(
    undefined as any,
    {
      type: GET_PUTAWAY_CANDIDATES_REQUEST_SUCCESS,
      payload: [toDisp2, toDisp3, surplus]
    } as any
  );

  it('only change the candidate that was put away, not the others of the same lane and lot', () => {
    const state = reducer(loaded, setPutawayCandidateRemainingQuantity(putawayCandidateKey(toDisp2), 0) as any);
    expect(state.putawayOverrides).toEqual({ [putawayCandidateKey(toDisp2)]: 0 });
  });

  it('are dropped once the server has caught up', () => {
    const state = reducer(loaded, setPutawayCandidateRemainingQuantity(putawayCandidateKey(toDisp2), 0) as any);
    const refreshed = reducer(state, {
      type: GET_PUTAWAY_CANDIDATES_REQUEST_SUCCESS,
      payload: [toDisp3, surplus]
    } as any);
    expect(refreshed.putawayOverrides).toEqual({});
  });
});
