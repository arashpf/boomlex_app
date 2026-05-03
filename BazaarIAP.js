// BazaarIAP.js
import { NativeModules } from 'react-native';

const { BazaarIAPModule } = NativeModules;

export default {
  /**
   * Connect to Bazaar billing service
   * @returns {Promise<boolean>}
   */
  connect() {
    return BazaarIAPModule.connect();
  },

  /**
   * Purchase a product
   * @param {string} sku - Product SKU
   * @param {string} payload - Developer payload (optional)
   * @returns {Promise<object>} Purchase data
   */
  purchase(sku, payload = '') {
    return BazaarIAPModule.purchase(sku, payload);
  },

  /**
   * Consume a purchase
   * @param {string} purchaseToken
   * @returns {Promise<boolean>}
   */
  consume(purchaseToken) {
    return BazaarIAPModule.consume(purchaseToken);
  },

  /**
   * Query purchased items
   * @returns {Promise<Array>} List of purchases
   */
  queryPurchases() {
    return BazaarIAPModule.queryPurchases();
  },

  /**
   * Disconnect from billing service
   */
  disconnect() {
    return BazaarIAPModule.disconnect();
  }
};
