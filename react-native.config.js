module.exports = {
  dependency: {
    platforms: {
      android: {
        sourceDir: './android',
        packageImportPath: 'import com.reactnativealipay.alipay.RNAlipayPackage;',
        packageInstance: 'new RNAlipayPackage()',
      },
      ios: {
        podspecPath: './react-native-alipay.podspec',
      },
    },
  },
};
