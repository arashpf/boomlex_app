// src/services/billing/index.js
import { IS_BAZAAR, IS_MYKET, MARKET } from '../../config/market';

let billingModule;

if (IS_BAZAAR) {
  billingModule = require('./bazaarBilling');
} else if (IS_MYKET) {
  billingModule = require('./myketBilling');
} else {
  throw new Error('Unknown market: ' + MARKET);
}

// Re-export the hook so consumers can do: import { useBilling } from '...'
export const useBilling = billingModule.useBilling;

// Optional: also export a default for convenience
export default billingModule;