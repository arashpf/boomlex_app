// react-native.config.js
module.exports = {
    project: {
        ios: {},
        android: {}
    },
    assets: ['./assets/fonts/'],
    dependencies: {
        '@cafebazaar/react-native-poolakey': {
            platforms: {
                // Disable Android autolinking so we can control it via Gradle flavors
                android: null,   
            },
        },
    },
};