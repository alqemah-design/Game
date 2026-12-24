/**
 * app.json is the source of truth; this only lets a build choose the purchase mode without editing it:
 *   PURCHASE_MODE=store  → real App Store / Google Play subscriptions (TestFlight and store releases)
 *   PURCHASE_MODE=test   → buying just unlocks (test APKs, development)
 */
module.exports = ({ config }) => {
  const mode = process.env.PURCHASE_MODE;
  if (mode && mode !== 'store' && mode !== 'test') throw new Error(`PURCHASE_MODE must be "store" or "test", got "${mode}"`);
  return { ...config, extra: { ...config.extra, purchaseMode: mode || config.extra?.purchaseMode } };
};
