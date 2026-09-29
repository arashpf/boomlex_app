// src/config/market.js
import { NativeModules, Platform } from 'react-native';

let marketName = 'bazaar'; // default fallback

if (Platform.OS === 'android') {
  // Read from BuildConfig via a tiny native module, or use react-native-config
  // Option A: If using react-native-build-config
  try {
    const BuildConfig = require('react-native-build-config').default;
    marketName = BuildConfig.MARKET_NAME || 'bazaar';
  } catch (e) {
    // Option B: Fallback — read from a native module you expose
    marketName = NativeModules.MarketInfo?.marketName || 'bazaar';
  }
}

export const MARKET = marketName; // 'bazaar' or 'myket'
export const IS_BAZAAR = MARKET === 'bazaar';
export const IS_MYKET = MARKET === 'myket';