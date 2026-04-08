/**
 * 支付宝登录 & 支付 Demo
 *
 * @format
 */

import React, { useState, useEffect } from 'react';
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

// 通过包名引入（npm link / 本地路径依赖）
import { Alipay, AlipayResultStatus } from '@db-rn/react-native-alipay';

// ============================================================
// 配置区 —— 替换为你自己的参数
// ============================================================

/** iOS URL Scheme，通常为 alipay + appId */
const ALIPAY_SCHEME = 'alipayxxxx';

/**
 * 授权登录信息字符串（由后端签名生成）
 * 格式示例：
 * apiname=com.alipay.account.auth&app_id=xxx&auth_type=AUTHACCOUNT&...&sign=xxx&sign_type=RSA2
 */
const DEFAULT_AUTH_INFO = 'apiname=com.alipay.account.authvice&FzryN7D8paoYlLUfAfUgcMLIiJkfsBlYZyr%%2FgC%%2FlrdDwyBy2BueSZ6Z8QHruiiu%2F%2FhEIxUJMPrzQjq9s8HtfceB129l13%2Fg%3D%3D';

/**
 * 支付订单信息字符串（由后端签名生成）
 * 格式示例：
 * app_id=xxx&biz_content=%7B...%7D&charset=utf-8&...&sign=xxx&sign_type=RSA2
 */
const DEFAULT_ORDER_INFO = 'method=alipay.trade.app.pay&app_id=xxxx&charset=utf-8&version=1.0&rade_no%22%3A%2220260407155856815969%22%2C%2XAMbbg%2FY6zAINiWCEqtVryK80fLiJjxV0f9xADbXr%%%%%3D%3D';

// ============================================================
// App Component
// ============================================================

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [sdkVersion, setSdkVersion] = useState<string>('获取中...');
  const [authInfo, setAuthInfo] = useState<string>(DEFAULT_AUTH_INFO);
  const [orderInfo, setOrderInfo] = useState<string>(DEFAULT_ORDER_INFO);
  const [resultText, setResultText] = useState<string>('暂无结果');
  const [loading, setLoading] = useState<boolean>(false);

  // 初始化：设置 Scheme & 获取 SDK 版本
  useEffect(() => {
    // iOS 必须设置 URL Scheme
    if (Platform.OS === 'ios') {
      Alipay.setScheme(ALIPAY_SCHEME);
    }

    // 获取 SDK 版本号
    Alipay.getVersion().then(version => {
      setSdkVersion(version);
    });
  }, []);

  /**
   * 解析支付宝返回的状态码为可读文本
   */
  const getStatusMessage = (status: string): string => {
    switch (status) {
      case AlipayResultStatus.SUCCESS:
        return '成功 (9000)';
      case AlipayResultStatus.PROCESSING:
        return '处理中 (8000)';
      case AlipayResultStatus.FAILED:
        return '失败 (4000)';
      case AlipayResultStatus.REPEAT:
        return '重复请求 (5000)';
      case AlipayResultStatus.CANCELLED:
        return '用户取消 (6001)';
      case AlipayResultStatus.NETWORK_ERROR:
        return '网络错误 (6002)';
      case AlipayResultStatus.ACCOUNT_FROZEN:
        return '账户被冻结 (6004)';
      default:
        return `未知状态 (${status})`;
    }
  };

  /**
   * 支付宝授权登录
   */
  const handleAuth = async () => {
    if (!authInfo.trim()) {
      Alert.alert('提示', '请先填入授权信息字符串（authInfo）');
      return;
    }

    if (!Alipay.isAvailable()) {
      Alert.alert('错误', '支付宝模块不可用，请检查原生模块配置');
      return;
    }

    setLoading(true);
    setResultText('正在发起授权登录...');

    try {
      const result = await Alipay.auth(authInfo);
      console.log(result, '授权结果 js测调用');

      const statusMsg = getStatusMessage(result.resultStatus);
      let output = `【授权登录结果】\n状态: ${statusMsg}\nMemo: ${result.memo || '无'}\n`;

      if (result.resultStatus === AlipayResultStatus.SUCCESS) {
        output += `\n--- 授权成功 ---`;
        output += `\n\n原始 result:\n${result.result}`;
        Alert.alert('授权成功', result.result);
      } else {
        output += `\n原始 result:\n${result.result || '无'}`;
        Alert.alert('授权未成功', statusMsg);
      }

      setResultText(output);
    } catch (error: any) {
      const errorMsg = `授权异常: ${error.message || error}`;
      setResultText(errorMsg);
      Alert.alert('授权异常', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 支付宝支付
   */
  const handlePay = async () => {
    if (!orderInfo.trim()) {
      Alert.alert('提示', '请先填入订单信息字符串（orderInfo）');
      return;
    }

    if (!Alipay.isAvailable()) {
      Alert.alert('错误', '支付宝模块不可用，请检查原生模块配置');
      return;
    }

    setLoading(true);
    setResultText('正在发起支付...');

    try {
      const result = await Alipay.pay(orderInfo);

      const statusMsg = getStatusMessage(result.resultStatus);
      let output = `【支付结果】\n状态: ${statusMsg}\nMemo: ${result.memo || '无'}\n`;

      if (result.resultStatus === AlipayResultStatus.SUCCESS) {
        output += `\n--- 支付成功 ---`;
        output += `\n原始 result:\n${result.result}`;
        Alert.alert('支付成功', '订单支付已完成');
      } else if (result.resultStatus === AlipayResultStatus.PROCESSING) {
        output += `\n--- 正在处理 ---`;
        output += `\n原始 result:\n${result.result || '无'}`;
        Alert.alert('支付处理中', '支付正在处理，请稍后查询结果');
      } else {
        output += `\n原始 result:\n${result.result || '无'}`;
        Alert.alert('支付未成功', statusMsg);
      }

      setResultText(output);
    } catch (error: any) {
      const errorMsg = `支付异常: ${error.message || error}`;
      setResultText(errorMsg);
      Alert.alert('支付异常', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // Render
  // ============================================================

  const bgColor = isDarkMode ? '#1a1a2e' : '#f5f7fa';
  const cardBg = isDarkMode ? '#16213e' : '#ffffff';
  const textColor = isDarkMode ? '#e0e0e0' : '#333333';
  const secondaryText = isDarkMode ? '#a0a0a0' : '#666666';
  const inputBg = isDarkMode ? '#0f3460' : '#f0f2f5';
  const inputBorder = isDarkMode ? '#1a4a7a' : '#d9d9d9';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={bgColor}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor }]}>
            支付宝 SDK Demo
          </Text>
          <Text style={[styles.subtitle, { color: secondaryText }]}>
            SDK 版本: {sdkVersion} | 模块状态:{' '}
            {Alipay.isAvailable() ? '✅ 可用' : '❌ 不可用'}
          </Text>
        </View>

        {/* 授权登录区 */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>
            🔐 授权登录
          </Text>
          <Text style={[styles.label, { color: secondaryText }]}>
            authInfo（后端签名生成的授权信息）:
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: inputBg,
                borderColor: inputBorder,
                color: textColor,
              },
            ]}
            value={authInfo}
            onChangeText={setAuthInfo}
            placeholder="粘贴授权信息字符串..."
            placeholderTextColor={secondaryText}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={[styles.button, styles.authButton, loading && styles.buttonDisabled]}
            onPress={handleAuth}
            disabled={loading}
            activeOpacity={0.7}>
            <Text style={styles.buttonText}>
              {loading ? '处理中...' : '发起授权登录'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 支付区 */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>💰 支付</Text>
          <Text style={[styles.label, { color: secondaryText }]}>
            orderInfo（后端签名生成的订单信息）:
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: inputBg,
                borderColor: inputBorder,
                color: textColor,
              },
            ]}
            value={orderInfo}
            onChangeText={setOrderInfo}
            placeholder="粘贴订单信息字符串..."
            placeholderTextColor={secondaryText}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={[styles.button, styles.payButton, loading && styles.buttonDisabled]}
            onPress={handlePay}
            disabled={loading}
            activeOpacity={0.7}>
            <Text style={styles.buttonText}>
              {loading ? '处理中...' : '发起支付'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 结果展示区 */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>
            📋 调用结果
          </Text>
          <View
            style={[
              styles.resultBox,
              { backgroundColor: inputBg, borderColor: inputBorder },
            ]}>
            <Text style={[styles.resultText, { color: textColor }]} selectable>
              {resultText}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 6,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  button: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  authButton: {
    backgroundColor: '#1677ff',
  },
  payButton: {
    backgroundColor: '#1890ff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
  },
  resultText: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});

export default App;
