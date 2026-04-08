/**
 * @db-rn/react-native-alipay 类型定义
 */

/**
 * 支付宝支付/授权原始返回结果
 */
export interface AlipayResultType {
  /** 状态码：9000=成功, 6001=用户取消, 4000=失败, 6002=网络错误 */
  resultStatus: string;
  /** 支付宝返回的原始结果字符串 */
  result: string;
  /** 备注信息 */
  memo: string;
}

/**
 * 支付宝结果状态码枚举
 */
export enum AlipayResultStatus {
  /** 支付/授权成功 */
  SUCCESS = '9000',
  /** 正在处理中 */
  PROCESSING = '8000',
  /** 支付/授权失败 */
  FAILED = '4000',
  /** 重复请求 */
  REPEAT = '5000',
  /** 用户取消 */
  CANCELLED = '6001',
  /** 网络连接出错 */
  NETWORK_ERROR = '6002',
  /** 支付账户被冻结 */
  ACCOUNT_FROZEN = '6004',
}

/**
 * 支付宝支付参数（传给后端接口生成 orderInfo）
 */
export interface AlipayPayParams {
  /** 订单总金额 */
  total_amount: number | string;
  /** 商品名称/标题 */
  subject: string;
  /** 订单描述 */
  desc?: string;
  /** 支付方式（2=支付宝） */
  payment_method: number;
  /** 订单号 */
  order_number: string;
  /** 备注 */
  remark?: string;
}

/**
 * 封装后的支付结果
 */
export interface AlipayPayResult {
  /** 是否支付成功 */
  success: boolean;
  /** 支付宝返回的原始结果 */
  rawResult: AlipayResultType;
  /** 状态码 */
  resultStatus: string;
  /** 可读的结果信息 */
  message: string;
}
