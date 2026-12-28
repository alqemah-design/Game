/**
 * app.json is the source of truth; this only lets a build choose a few values without editing it:
 *   PURCHASE_MODE=store  → real App Store / Google Play subscriptions (TestFlight and store releases)
 *   PURCHASE_MODE=test   → buying just unlocks (test APKs, development)
 *   IOS_BUILD_NUMBER=N   → iOS build number (CFBundleVersion); each App Store Connect upload needs a new one
 */
module.exports = ({ config }) => {
  const mode = process.env.PURCHASE_MODE;
  if (mode && mode !== 'store' && mode !== 'test') throw new Error(`PURCHASE_MODE must be "store" or "test", got "${mode}"`);
  const build = process.env.IOS_BUILD_NUMBER;
  if (build && !/^\d+$/.test(build)) throw new Error(`IOS_BUILD_NUMBER must be a whole number, got "${build}"`);
  return {
    ...config,
    ios: { ...config.ios, buildNumber: build || config.ios?.buildNumber },
    extra: { ...config.extra, purchaseMode: mode || config.extra?.purchaseMode },
  };
};
