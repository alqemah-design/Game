import { entitlementFrom, isCancelCode, pickOfferToken } from '../entitlement';
import type { Plan } from '../monetization';

const plans: Plan[] = [
  { id: 'monthly', productId: 'kidsbrain.premium.monthly', label: { ar: 'شهري', en: 'Monthly' }, priceLabel: { ar: '', en: '' } },
  { id: 'yearly', productId: 'kidsbrain.premium.yearly', label: { ar: 'سنوي', en: 'Yearly' }, priceLabel: { ar: '', en: '' } },
];

describe('entitlementFrom', () => {
  it('is inactive without subscriptions', () => {
    expect(entitlementFrom([], plans)).toEqual({ active: false });
  });
  it('maps the store product back to the dashboard plan', () => {
    expect(entitlementFrom([{ productId: 'kidsbrain.premium.yearly', isActive: true, transactionDate: 5 }], plans)).toEqual({ active: true, planId: 'yearly', since: 5 });
  });
  it('ignores expired and unknown products', () => {
    expect(entitlementFrom([
      { productId: 'kidsbrain.premium.monthly', isActive: false },
      { productId: 'some.other.app.product', isActive: true },
    ], plans).active).toBe(false);
  });
});

describe('pickOfferToken', () => {
  it('prefers the base plan over tagged promo offers', () => {
    expect(pickOfferToken([
      { offerTokenAndroid: 'promo', offerTagsAndroid: ['trial'] },
      { offerTokenAndroid: 'base', offerTagsAndroid: [] },
    ])).toBe('base');
  });
  it('falls back to the first usable offer, or nothing', () => {
    expect(pickOfferToken([{ offerTokenAndroid: null }, { offerTokenAndroid: 'a', offerTagsAndroid: ['x'] }])).toBe('a');
    expect(pickOfferToken(undefined)).toBeUndefined();
    expect(pickOfferToken([])).toBeUndefined();
  });
});

it('recognises cancellation', () => {
  expect(isCancelCode('user-cancelled')).toBe(true);
  expect(isCancelCode('network-error')).toBe(false);
});
