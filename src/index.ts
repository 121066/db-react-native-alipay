/**
 * @db-rn/react-native-alipay
 *
 * React Native 支付宝 SDK 原生模块
 * 支持支付宝支付、授权登录，兼容新架构 (TurboModule) 和旧架构 (Bridge)
 *
 * @example
 * import { Alipay, AlipayResultStatus } from '@db-rn/react-native-alipay';
 *
 * // 设置 URL Scheme（iOS 必须）
 * Alipay.setScheme('alipay2021005143661696');
 *
 * // 发起支付
 * const result = await Alipay.pay(orderInfo);
 * if (result.resultStatus === AlipayResultStatus.SUCCESS) {
 *   console.log('支付成功');
 * }
 *
 * // 授权登录
 * const authResult = await Alipay.auth(authInfo);
 */

import { NativeModules, Platform } from 'react-native';
import NativeAlipayTurbo from './NativeAlipay';
import type { AlipayResultType } from './types';

// ============================================================
// 原生模块获取（自动适配新旧架构）
// ============================================================

/**
 * 获取可用的支付宝原生模块
 *
 * 优先级：
 * - Android: TurboModule > Bridge 模块
 * - iOS: Bridge 模块 > TurboModule（iOS TurboModule 绑定可能不完整）
 *
 * @returns 原生模块实例，不可用时返回 null
 */
const getAlipayModule = (): any => {
  if (Platform.OS === 'ios') {
    // iOS: 优先 Bridge 模块（稳定可用）
    if (NativeModules.RNAlipay) {
      return NativeModules.RNAlipay;
    }
    if (NativeAlipayTurbo) {
      return NativeAlipayTurbo;
    }
  } else {
    // Android: 优先 TurboModule
    if (NativeAlipayTurbo) {
      return NativeAlipayTurbo;
    }
    if (NativeModules.RNAlipay) {
      return NativeModules.RNAlipay;
    }
  }
  return null;
};

const AlipayNativeModule = getAlipayModule();

// ============================================================
// 高级 API 封装
// ============================================================

/**
 * 支付宝模块 - 提供支付、授权、配置等功能
 *
 * @example
 * import { Alipay } from '@db-rn/react-native-alipay';
 *
 * // 1. iOS 设置 URL Scheme（必须在支付/授权前调用）
 * Alipay.setScheme('alipay2021005143661696');
 *
 * // 2. 发起支付
 * const payResult = await Alipay.pay(orderInfoString);
 *
 * // 3. 授权登录
 * const authResult = await Alipay.auth(authInfoString);
 */
export const Alipay = {
  /**
   * 检查支付宝模块是否可用
   *
   * @returns true 表示原生模块已加载
   *
   * @example
   * if (!Alipay.isAvailable()) {
   *   console.warn('支付宝模块不可用');
   * }
   */
  isAvailable(): boolean {
    return !!AlipayNativeModule;
  },

  /**
   * 设置 URL Scheme（iOS 端必须在支付/授权前调用）
   *
   * 支付宝支付/授权完成后通过此 scheme 跳回应用。
   * 需与 Info.plist 中配置的 URL Scheme 一致。
   * Android 端调用无效果（空实现）。
   *
   * @param scheme - URL Scheme，通常为 `alipay${appId}`
   *
   * @example
   * Alipay.setScheme('alipay2021005143661696');
   */
  setScheme(scheme: string): void {
    if (!AlipayNativeModule) {
      console.warn('[@db-rn/alipay] 模块不可用，setScheme 无效');
      return;
    }
    AlipayNativeModule.setAlipayScheme(scheme);
  },

  /**
   * 设置沙箱/线上环境
   *
   * - Android：通过 AlipaySDK EnvUtils 切换
   * - iOS：空实现，沙箱由后端签名时的网关地址控制
   *
   * @param isSandbox - true=沙箱, false=线上
   *
   * @example
   * // 开发环境使用沙箱
   * if (__DEV__) {
   *   Alipay.setSandbox(true);
   * }
   */
  setSandbox(isSandbox: boolean): void {
    if (!AlipayNativeModule) {
      console.warn('[@db-rn/alipay] 模块不可用，setSandbox 无效');
      return;
    }
    AlipayNativeModule.setAlipaySandbox(isSandbox);
  },

  /**
   * 发起支付宝支付
   *
   * @param orderInfo - 后端签名后的订单信息字符串（由服务端通过支付宝 SDK 生成）
   * @returns 支付结果对象
   * @throws 原生模块不可用时抛出错误
   *
   * 结果状态码说明：
   * - 9000：支付成功
   * - 8000：正在处理中（可能支付成功但需要确认）
   * - 4000：支付失败
   * - 5000：重复请求
   * - 6001：用户取消
   * - 6002：网络连接出错
   * - 6004：支付账户被冻结
   *
   * @example
   * try {
   *   const result = await Alipay.pay(orderInfo);
   *   switch (result.resultStatus) {
   *     case '9000':
   *       console.log('支付成功');
   *       break;
   *     case '6001':
   *       console.log('用户取消');
   *       break;
   *     default:
   *       console.log('支付失败:', result.memo);
   *   }
   * } catch (e) {
   *   console.error('支付异常:', e);
   * }
   */
  async pay(orderInfo: string): Promise<AlipayResultType> {
    if (!AlipayNativeModule) {
      throw new Error('[@db-rn/alipay] 支付宝原生模块不可用，请检查安装配置');
    }
    return AlipayNativeModule.alipay(orderInfo);
  },

  /**
   * 支付宝授权登录
   *
   * @param authInfo - 后端签名后的授权信息字符串
   * @returns 授权结果对象，result 字段中包含 auth_code
   * @throws 原生模块不可用时抛出错误
   *
   * @example
   * try {
   *   const result = await Alipay.auth(authInfo);
   *   if (result.resultStatus === '9000') {
   *     // 从 result.result 解析 auth_code
   *     // result.result 格式: "auth_code=xxx&result_code=200&alipay_open_id=xxx"
   *     const params = new URLSearchParams(result.result);
   *     const authCode = params.get('auth_code');
   *     // 将 authCode 发送给后端换取登录 token
   *   }
   * } catch (e) {
   *   console.error('授权异常:', e);
   * }
   */
  async auth(authInfo: string): Promise<AlipayResultType> {
    if (!AlipayNativeModule) {
      throw new Error('[@db-rn/alipay] 支付宝原生模块不可用，请检查安装配置');
    }
    return AlipayNativeModule.authInfo(authInfo);
  },

  /**
   * 获取支付宝 SDK 版本号
   *
   * @returns SDK 版本字符串，SDK 不可用时返回 'sdk_not_available'
   *
   * @example
   * const version = await Alipay.getVersion();
   * console.log('AlipaySDK:', version); // e.g. '15.8.40'
   */
  async getVersion(): Promise<string> {
    if (!AlipayNativeModule) {
      return 'module_not_available';
    }
    return AlipayNativeModule.getVersion();
  },
};

// ============================================================
// 导出
// ============================================================

export { AlipayResultStatus } from './types';
export type {
  AlipayResultType,
  AlipayPayParams,
  AlipayPayResult,
} from './types';

export default Alipay;
