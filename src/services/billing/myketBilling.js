import { useMyket } from 'iab-myket-reactnative';

const RSA_KEY = 'YOUR_MYKET_RSA_KEY_HERE';

export const useBilling = () => {
  const myket = useMyket(RSA_KEY);
  return {
    purchaseProduct: (sku) => myket.purchaseProduct(sku),
    consumePurchase: (token) => myket.consumePurchase(token),
    marketName: 'myket',
  };
};