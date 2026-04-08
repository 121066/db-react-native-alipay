// RNAlipay.m
// @db-rn/react-native-alipay
//
// iOS 支付宝原生模块 - 旧架构 (Bridge) 版本
//
// SDK 可用性检测：
// 使用 __has_include 在编译时检测 AlipaySDK 头文件是否存在。
// 真机构建通过 pod install 引入 AlipaySDK-iOS 后自动可用；
// 模拟器构建通过 SIMULATOR=1 pod install 跳过 SDK，自动走 stub。

#import "RNAlipay.h"

// ============================================================
// 条件编译：通过 __has_include 检测 SDK 是否引入
// 无需依赖外部宏注入，编译器直接判断头文件是否可用
// ============================================================
#if __has_include(<AlipaySDK/AlipaySDK.h>)
#define ALIPAY_AVAILABLE 1
#import <AlipaySDK/AlipaySDK.h>
#else
#define ALIPAY_AVAILABLE 0
#endif

@interface RNAlipay ()
@property (nonatomic, copy) RCTPromiseResolveBlock payOrderResolve;
@end

@implementation RNAlipay
{
    NSString *alipayScheme;
}

RCT_EXPORT_MODULE()

- (instancetype)init
{
    self = [super init];
    if (self) {
        // 监听 URL 回调通知（支付宝支付/授权完成后跳回 App）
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

#pragma mark - 安全 resolve（防止多次调用）

/**
 * 安全地 resolve Promise，确保只调用一次。
 * AlipaySDK 的结果可能通过 callback 或 URL 回调两个路径返回，
 * 必须保证 Promise 只 resolve 一次，否则 RN 会崩溃。
 */
- (void)safeResolve:(NSDictionary *)result
{
    if (self.payOrderResolve) {
        self.payOrderResolve(result);
        self.payOrderResolve = nil;
    }
}

#pragma mark - URL 回调处理

/**
 * 处理支付宝 App 跳回后的 URL 回调。
 * 当用户从支付宝 App 返回时，系统通过 URL Scheme 将结果传递回来。
 */
- (BOOL)handleOpenURL:(NSNotification *)aNotification
{
    NSString *aURLString = [aNotification userInfo][@"url"];
    NSURL *aURL = [NSURL URLWithString:aURLString];

    if ([aURL.host isEqualToString:@"safepay"]) {
#if ALIPAY_AVAILABLE
        __weak __typeof__(self) weakSelf = self;

        // 处理支付结果 URL
        [[AlipaySDK defaultService] processOrderWithPaymentResult:aURL
                                                  standbyCallback:^(NSDictionary *resultDic) {
            NSLog(@"[RNAlipay] URL 回调 - 支付结果: %@", resultDic);
            [weakSelf safeResolve:resultDic];
        }];

        // 处理授权结果 URL
        [[AlipaySDK defaultService] processAuth_V2Result:aURL
                                         standbyCallback:^(NSDictionary *resultDic) {
            NSLog(@"[RNAlipay] URL 回调 - 授权结果: %@", resultDic);
            [weakSelf safeResolve:resultDic];
        }];
#endif
    }
    return NO;
}

#pragma mark - 设置 URL Scheme

/**
 * 设置支付宝回调 URL Scheme。
 * 必须与 Info.plist 中配置的 URL Scheme 一致，
 * 用于支付宝 App 支付/授权完成后跳回本应用。
 *
 * @param scheme URL Scheme 字符串，如 @"alipay2021005143661696"
 */
RCT_EXPORT_METHOD(setAlipayScheme:(NSString *)scheme) {
    alipayScheme = scheme;
    NSLog(@"[RNAlipay] setAlipayScheme: %@", scheme);
}

#pragma mark - 发起支付

/**
 * 发起支付宝支付。
 *
 * @param info    后端签名后的订单信息字符串
 * @param resolve Promise 成功回调
 * @param reject  Promise 失败回调
 *
 * 注意：AlipaySDK 的 UI 操作（跳转支付宝 App）必须在主线程执行。
 */
RCT_EXPORT_METHOD(alipay:(NSString *)info
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if ALIPAY_AVAILABLE
    self.payOrderResolve = resolve;

    __weak __typeof__(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        [[AlipaySDK defaultService] payOrder:info
                                  fromScheme:alipayScheme
                                    callback:^(NSDictionary *resultDic) {
            NSLog(@"[RNAlipay] callback - 支付结果: %@", resultDic);
            [weakSelf safeResolve:resultDic];
        }];
    });
#else
    NSLog(@"[RNAlipay] SDK 不可用（模拟器或未引入 AlipaySDK Pod），返回模拟支付结果");
    resolve(@{
        @"resultStatus": @"9000",
        @"result": @"模拟环境 - 模拟支付成功",
        @"memo": @"simulator_mock"
    });
#endif
}

#pragma mark - 授权登录

/**
 * 发起支付宝授权登录。
 */
RCT_EXPORT_METHOD(authInfo:(NSString *)info
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if ALIPAY_AVAILABLE
    self.payOrderResolve = resolve;

    __weak __typeof__(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        [[AlipaySDK defaultService] auth_V2WithInfo:info
                                         fromScheme:alipayScheme
                                           callback:^(NSDictionary *resultDic) {
            NSLog(@"[RNAlipay] callback - 授权结果: %@", resultDic);
            [weakSelf safeResolve:resultDic];
        }];
    });
#else
    NSLog(@"[RNAlipay] SDK 不可用（模拟器或未引入 AlipaySDK Pod），返回模拟授权结果");
    resolve(@{
        @"resultStatus": @"9000",
        @"result": @"auth_code=simulator_mock_auth_code&result_code=200",
        @"memo": @"simulator_mock"
    });
#endif
}

#pragma mark - 设置沙箱环境

/**
 * 设置沙箱/线上环境（iOS 端空实现）。
 * iOS 支付宝 SDK 没有 EnvUtils，沙箱切换由后端签名时的网关地址控制。
 */
RCT_EXPORT_METHOD(setAlipaySandbox:(BOOL)isSandbox) {
    NSLog(@"[RNAlipay] setAlipaySandbox: %@（iOS 端沙箱通过后端网关控制）",
          isSandbox ? @"YES" : @"NO");
}

#pragma mark - 获取 SDK 版本

/**
 * 获取支付宝 SDK 版本号。
 * SDK 不可用时返回 @"sdk_not_available"。
 */
RCT_EXPORT_METHOD(getVersion:(RCTPromiseResolveBlock)resolve
                    rejecter:(RCTPromiseRejectBlock)reject) {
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

@end
