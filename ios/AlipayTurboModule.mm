// AlipayTurboModule.mm
// @db-rn/react-native-alipay
//
// iOS 支付宝原生模块 - 新架构 (TurboModule) 版本

#import "AlipayTurboModule.h"

// ============================================================
// 条件编译：通过 __has_include 检测 SDK 是否引入
// ============================================================
#if __has_include(<AlipaySDK/AlipaySDK.h>)
#define ALIPAY_AVAILABLE 1
#import <AlipaySDK/AlipaySDK.h>
#else
#define ALIPAY_AVAILABLE 0
#endif

#ifdef RCT_NEW_ARCH_ENABLED
#import <ReactCommon/RCTTurboModule.h>
#endif

@interface AlipayTurboModule ()
@property (nonatomic, copy) RCTPromiseResolveBlock payOrderResolve;
@end

@implementation AlipayTurboModule
{
    NSString *alipayScheme;
}

RCT_EXPORT_MODULE(AlipayTurboModule)

- (instancetype)init
{
    self = [super init];
    if (self) {
        [[NSNotificationCenter defaultCenter] addObserver:self
                                                 selector:@selector(handleOpenURL:)
                                                     name:@"RCTOpenURLNotification"
                                                   object:nil];
    }
    return self;
}

- (void)dealloc
{
    [[NSNotificationCenter defaultCenter] removeObserver:self];
}

#pragma mark - URL 回调处理

- (BOOL)handleOpenURL:(NSNotification *)aNotification
{
    NSString *aURLString = [aNotification userInfo][@"url"];
    NSURL *aURL = [NSURL URLWithString:aURLString];

    if ([aURL.host isEqualToString:@"safepay"]) {
#if ALIPAY_AVAILABLE
        __weak __typeof__(self) weakSelf = self;

        [[AlipaySDK defaultService] processOrderWithPaymentResult:aURL
                                                  standbyCallback:^(NSDictionary *resultDic) {
            NSLog(@"[AlipayTurbo] 支付结果: %@", resultDic);
            if (weakSelf.payOrderResolve) {
                weakSelf.payOrderResolve(resultDic);
                weakSelf.payOrderResolve = nil;
            }
        }];

        [[AlipaySDK defaultService] processAuth_V2Result:aURL
                                         standbyCallback:^(NSDictionary *resultDic) {
            NSLog(@"[AlipayTurbo] 授权结果: %@", resultDic);
            if (weakSelf.payOrderResolve) {
                weakSelf.payOrderResolve(resultDic);
                weakSelf.payOrderResolve = nil;
            }
        }];
#endif
    }
    return NO;
}

#pragma mark - 设置 URL Scheme

RCT_EXPORT_METHOD(setAlipayScheme:(NSString *)scheme) {
    alipayScheme = scheme;
    NSLog(@"[AlipayTurbo] setAlipayScheme: %@", scheme);
}

#pragma mark - 发起支付

RCT_EXPORT_METHOD(alipay:(NSString *)orderInfo
                  resolve:(RCTPromiseResolveBlock)resolve
                   reject:(RCTPromiseRejectBlock)reject) {
#if ALIPAY_AVAILABLE
    self.payOrderResolve = resolve;

    __weak __typeof__(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        [[AlipaySDK defaultService] payOrder:orderInfo
                                  fromScheme:alipayScheme
                                    callback:^(NSDictionary *resultDic) {
            NSLog(@"[AlipayTurbo] callback - 支付结果: %@", resultDic);
            if (weakSelf.payOrderResolve) {
                weakSelf.payOrderResolve(resultDic);
                weakSelf.payOrderResolve = nil;
            }
        }];
    });
#else
    NSLog(@"[AlipayTurbo] SDK 不可用，返回模拟支付结果");
    resolve(@{
        @"resultStatus": @"9000",
        @"result": @"模拟环境 - 模拟支付成功 (TurboModule)",
        @"memo": @"simulator_mock"
    });
#endif
}

#pragma mark - 授权登录

RCT_EXPORT_METHOD(authInfo:(NSString *)authInfo
                   resolve:(RCTPromiseResolveBlock)resolve
                    reject:(RCTPromiseRejectBlock)reject) {
#if ALIPAY_AVAILABLE
    self.payOrderResolve = resolve;

    __weak __typeof__(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        [[AlipaySDK defaultService] auth_V2WithInfo:authInfo
                                         fromScheme:alipayScheme
                                           callback:^(NSDictionary *resultDic) {
            NSLog(@"[AlipayTurbo] callback - 授权结果: %@", resultDic);
            if (weakSelf.payOrderResolve) {
                weakSelf.payOrderResolve(resultDic);
                weakSelf.payOrderResolve = nil;
            }
        }];
    });
#else
    NSLog(@"[AlipayTurbo] SDK 不可用，返回模拟授权结果");
    resolve(@{
        @"resultStatus": @"9000",
        @"result": @"auth_code=simulator_mock_auth_code&result_code=200",
        @"memo": @"simulator_mock"
    });
#endif
}

#pragma mark - 设置沙箱环境

RCT_EXPORT_METHOD(setAlipaySandbox:(BOOL)isSandbox) {
    NSLog(@"[AlipayTurbo] setAlipaySandbox: %@（iOS 端沙箱通过后端网关控制）",
          isSandbox ? @"YES" : @"NO");
}

#pragma mark - 获取版本号

RCT_EXPORT_METHOD(getVersion:(RCTPromiseResolveBlock)resolve
                      reject:(RCTPromiseRejectBlock)reject) {
#if ALIPAY_AVAILABLE
    resolve([[AlipaySDK defaultService] currentVersion]);
#else
    resolve(@"sdk_not_available");
#endif
}

#pragma mark - 主线程初始化

+ (BOOL)requiresMainQueueSetup
{
    return YES;
}

// ======================== 新架构核心：C++ TurboModule 桥接 ========================
#ifdef RCT_NEW_ARCH_ENABLED
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::ObjCTurboModule>(params);
}
#endif

@end
