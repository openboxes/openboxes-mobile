import { putawayResultMessage } from '../src/screens/PutawayItem/lib';

describe('putawayResultMessage', () => {
  it('is the success message when the putaway was created', () => {
    expect(putawayResultMessage({ message: 'Order created successfully' })).toBe('Order created successfully');
  });

  it('is the server reason when the putaway was refused', () => {
    expect(
      putawayResultMessage({
        error: true,
        errorMessage: 'Stock staged for replenishment in LANE must be put away into disp3'
      })
    ).toBe('Stock staged for replenishment in LANE must be put away into disp3');
  });

  it('is never empty on error, as an empty toast crashes the app', () => {
    expect(putawayResultMessage({ error: true })).toBe('Unable to create the putaway');
    expect(putawayResultMessage({ error: true, errorMessage: '' })).toBe('Unable to create the putaway');
  });
});
