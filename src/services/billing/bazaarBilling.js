// src/services/billing/bazaarBilling.js

const RSA_KEY =
  'MIHNMA0GCSqGSIb3DQEBAQUAA4G7ADCBtwKBrwDZ3o3F1FKWVDj2WhekiXeET7d+49xt8KL29L0pZekfp2Ef4ft+Dx86ho774+M+ivxgR5vNpxE6+xeTdS/lxk7g4MCK/zk+CVoiCi2CoTkhe5YJ2+XvAqR6R93PMBC/E5ejZ26pDYDXpf6U1UOZWiaThwsraCfq+uAGNviU6koQtMTVs75Xg86xRxJrFe+R+TutSAllITHY28SZgnR0c6WnlWOG1dtTUdDujLtubScCAwEAAQ==';

/**
 * Bazaar billing hook.
 *
 * IMPORTANT: We intentionally use `require()` inside the hook instead of a
 * top-level `import { useBazaar } from '@cafebazaar/react-native-poolakey'`.
 *
 * Metro executes top-level imports as soon as this file is loaded. In the
 * Myket build, Poolakey's native module is not linked, so a top-level import
 * would crash with "Cannot read property 'useBazaar' of undefined" even if
 * this file is never actually invoked.
 *
 * By deferring the require to call time, the Myket build never touches
 * Poolakey, and the Bazaar build only loads it when the checkout flow runs.
 */
export const useBilling = () => {
  const poolakey = require('@cafebazaar/react-native-poolakey');
  const { useBazaar } = poolakey;

  const bazaar = useBazaar(RSA_KEY);

  return {
    marketName: 'bazaar',
    purchaseProduct: (sku) => bazaar.purchaseProduct(sku),
    consumePurchase: (token) => bazaar.consumePurchase(token),
  };
};