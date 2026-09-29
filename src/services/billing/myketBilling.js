// src/services/billing/myketBilling.js

const RSA_KEY =
  'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCPDTWgtSt3k9QQWiC8BQ7UXR5rjhVxy/fq4qD9reJfYasj1WcRsovoBuOpFXgG1vYmegeb9ZcxERvK0jRDokmAJa+arv6yVBKaPYelBFdbhjjSQwf3/rt57myOnGnTx4KwepAekzb9c6Fqz6QBbC3t/OijGCC/ir20uCp01gtxJQIDAQAB';

export const useBilling = () => {
  // Lazy require: only loads the Myket SDK when this hook actually runs.
  // In the Bazaar build, this file is never required (because market.js
  // returns IS_BAZAAR=true and index.js takes the bazaar branch), so the
  // Myket native module is never looked up.
  const myketModule = require('iab-myket-reactnative');
  const { useMyket } = myketModule;

  const myket = useMyket(RSA_KEY);

  return {
    marketName: 'myket',
    purchaseProduct: (sku) => myket.purchaseProduct(sku),
    consumePurchase: (token) => myket.consumePurchase(token),
  };
};