// AlipayTurboModule.h
// @db-rn/react-native-alipay
//
// iOS 支付宝原生模块 - 新架构 (TurboModule) 版本

#import <React/RCTBridgeModule.h>

#ifdef RCT_NEW_ARCH_ENABLED
#import <ReactCommon/RCTTurboModule.h>

@interface AlipayTurboModule : NSObject <RCTBridgeModule, RCTTurboModule>
#else
@interface AlipayTurboModule : NSObject <RCTBridgeModule>
#endif

@end
