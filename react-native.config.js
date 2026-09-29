// react-native.config.js
module.exports = {
    project: {
      ios: {},
      android: {},
    },
    assets: ['./assets/fonts/'],
    dependencies: {
      '@cafebazaar/react-native-poolakey': {
        platforms: {
          android: null,
        },
      },
      'iab-myket-reactnative': {
        platforms: {
          android: null,
        },
      },
    },
  };