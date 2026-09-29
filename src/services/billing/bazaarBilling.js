import { useBazaar } from '@cafebazaar/react-native-poolakey';

const RSA_KEY = 'MIHNMA0GCSqGSIb3DQEBAQUAA4G7ADCBtwKBrwDZ3o3F1FKWVDj2WhekiXeET7d+49xt8KL29L0pZekfp2Ef4ft+Dx86ho774+M+ivxgR5vNpxE6+xeTdS/lxk7g4MCK/zk+CVoiCi2CoTkhe5YJ2+XvAqR6R93PMBC/E5ejZ26pDYDXpf6U1UOZWiaThwsraCfq+uAGNviU6koQtMTVs75Xg86xRxJrFe+R+TutSAllITHY28SZgnR0c6WnlWOG1dtTUdDujLtubScCAwEAAQ==';

let bazaarInstance = null;

export const initBilling = () => {
  // Note: useBazaar is a hook, so this needs to be called inside a component
  // We'll expose a hook wrapper instead
};

export const useBilling = () => {
  const bazaar = useBazaar(RSA_KEY);
  return {
    purchaseProduct: (sku) => bazaar.purchaseProduct(sku),
    consumePurchase: (token) => bazaar.consumePurchase(token),
    marketName: 'bazaar',
  };
};