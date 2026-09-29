// src/services/billing/index.js
import { IS_BAZAAR, IS_MYKET, MARKET } from '../../config/market';

/**
 * Lazy billing selector.
 *
 * We intentionally do NOT do `require('./bazaarBilling')` at module load time.
 * Metro bundles every require it can find, but React Native's native module
 * lookup happens at *execution* time. If the Bazaar billing file is required
 * while running the Myket build, Poolakey's native module is missing and the
 * app crashes with "The package 'react-native-poolakey' doesn't seem to be linked".
 *
 * By putting the require() inside the hook, the wrong billing module is never
 * evaluated at runtime.
 */
export const useBilling = () => {
  if (IS_BAZAAR) {
    const { useBilling: useBazaarBilling } = require('./bazaarBilling');
    return useBazaarBilling();
  }

  if (IS_MYKET) {
    const { useBilling: useMyketBilling } = require('./myketBilling');
    return useMyketBilling();
  }

  throw new Error('Unknown market: ' + MARKET);
};

export default { useBilling };