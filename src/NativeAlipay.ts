/**
 * NativeAlipay.ts
 *
 * RN 新架构 TurboModule Spec 定义
 * 文件名必须以 "Native" 开头，用于 Codegen 生成接口代码
 *
 * 旧架构通过 NativeModules.RNAlipay 获取模块，无类型约束；
 * 新架构通过 TurboModuleRegistry 获取，有强类型 Spec 约束，
 * 原生端必须实现 Spec 中定义的所有方法。
 */

import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/**
 * 支付宝支付/授权返回结果类型
 */
export interface AlipayResultType {
  /** 状态码：9000=成功, 6001=用户取消, 4000=失败, 6002=网络错误 */
  resultStatus: string;
  /** 支付宝返回的原始结果字符串 */
  result: string;
  /** 备注信息（SDK 不可用时为 'simulator_mock'） */
  memo: string;
}

/**
 * TurboModule Spec 接口定义
 *
 * 新架构特性：
 * - 继承 TurboModule 接口，支持 JSI 直接调用（无需 Bridge 序列化）
 * - 方法签名强类型约束，原生端必须严格匹配
 * - 支持同步方法调用
 * - 模块懒加载，首次调用时才初始化
 */
export interface Spec extends TurboModule {
  /**
   * 发起支付宝支付
   *
   * @param orderInfo - 后端签名后的订单信息字符串（由服务端通过支付宝 SDK 生成）
   * @returns 支付结果，包含 resultStatus、result、memo
   *
   * @example
   * const result = await NativeAlipay.alipay(orderInfo);
   * if (result.resultStatus === '9000') {
   *   console.log('支付成功');
   * }
   */
  alipay(orderInfo: string): Promise<AlipayResultType>;

  /**
   * 支付宝授权登录
   *
   * @param authInfo - 后端签名后的授权信息字符串
   * @returns 授权结果，result 中包含 auth_code 等参数
   *
   * @example
   * const result = await NativeAlipay.authInfo(authInfoStr);
   * if (result.resultStatus === '9000') {
   *   const authCode = parseAuthCode(result.result);
   *   // 将 authCode 发送给后端换取 token
   * }
   */
  authInfo(authInfo: string): Promise<AlipayResultType>;

  /**
   * 设置沙箱/线上环境
   *
   * - Android：通过 EnvUtils 切换沙箱/线上网关
   * - iOS：空实现，沙箱切换由后端签名时的网关地址控制
   *
   * @param isSandbox - true: 沙箱环境, false: 线上环境
   */
  setAlipaySandbox(isSandbox: boolean): void;

  /**
   * 设置 URL Scheme（iOS 端必须调用）
   *
   * 支付宝支付/授权完成后通过此 scheme 跳回应用。
   * 需与 Info.plist 中配置的 URL Scheme 一致。
   * Android 端为空实现。
   *
   * @param scheme - URL Scheme 字符串，如 'alipay2021005143661696'
   */
  setAlipayScheme(scheme: string): void;

  /**
   * 获取支付宝 SDK 版本号
   *
   * @returns SDK 版本字符串，SDK 不可用时返回 'sdk_not_available'
   */
  getVersion(): Promise<string>;
}

/**
 * 通过 TurboModuleRegistry 获取原生模块
 *
 * 使用 get 而非 getEnforcing，模块不存在时返回 null，
 * 调用方可以通过 NativeModules.RNAlipay 回退到旧架构。
 */
export default TurboModuleRegistry.get<Spec>('AlipayTurboModule');
