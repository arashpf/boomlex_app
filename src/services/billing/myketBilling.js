import { useMyket } from 'iab-myket-reactnative';

const RSA_KEY = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCPDTWgtSt3k9QQWiC8BQ7UXR5rjhVxy/fq4qD9reJfYasj1WcRsovoBuOpFXgG1vYmegeb9ZcxERvK0jRDokmAJa+arv6yVBKaPYelBFdbhjjSQwf3/rt57myOnGnTx4KwepAekzb9c6Fqz6QBbC3t/OijGCC/ir20uCp01gtxJQIDAQAB';

export const useBilling = () => {
  const myket = useMyket(RSA_KEY);
  return {
    purchaseProduct: (sku) => myket.purchaseProduct(sku),
    consumePurchase: (token) => myket.consumePurchase(token),
    marketName: 'myket',
  };
};