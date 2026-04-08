package com.reactnativealipay.alipay;

import com.alipay.sdk.app.AuthTask;
import com.alipay.sdk.app.PayTask;
import com.alipay.sdk.app.EnvUtils;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Promise;

import java.util.Map;

/**
 * 支付宝原生模块 - 旧架构 (Bridge) 版本
 *
 * 提供支付宝支付、授权登录、沙箱设置等功能。
 * 所有涉及 AlipaySDK 的调用必须在子线程中执行。
 */
public class RNAlipayModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext reactContext;

    public RNAlipayModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "RNAlipay";
    }

    /**
     * 发起支付宝支付
     */
    @ReactMethod
    public void alipay(final String orderInfo, final Promise promise) {
        Thread payThread = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    PayTask alipay = new PayTask(getCurrentActivity());
                    Map<String, String> result = alipay.payV2(orderInfo, true);
                    promise.resolve(getWritableMap(result));
                } catch (Exception e) {
                    promise.reject("ALIPAY_PAY_ERROR", "支付调用失败: " + e.getMessage(), e);
                }
            }
        });
        payThread.start();
    }

    /**
     * 支付宝授权登录
     */
    @ReactMethod
    public void authInfo(final String infoStr, final Promise promise) {
        Thread authThread = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    AuthTask authTask = new AuthTask(getCurrentActivity());
                    Map<String, String> map = authTask.authV2(infoStr, true);
                    promise.resolve(getWritableMap(map));
                } catch (Exception e) {
                    promise.reject("ALIPAY_AUTH_ERROR", "授权调用失败: " + e.getMessage(), e);
                }
            }
        });
        authThread.start();
    }

    /**
     * 设置 URL Scheme（Android 端空实现）
     */
    @ReactMethod
    public void setAlipayScheme(String scheme) {
        android.util.Log.d("RNAlipay", "setAlipayScheme: " + scheme + " (Android 端无需处理)");
    }

    /**
     * 设置支付宝沙箱/线上环境
     */
    @ReactMethod
    public void setAlipaySandbox(Boolean isSandbox) {
        if (isSandbox) {
            EnvUtils.setEnv(EnvUtils.EnvEnum.SANDBOX);
        } else {
            EnvUtils.setEnv(EnvUtils.EnvEnum.ONLINE);
        }
        android.util.Log.d("RNAlipay", "setAlipaySandbox: " + isSandbox);
    }

    /**
     * 获取支付宝 SDK 版本号
     */
    @ReactMethod
    public void getVersion(Promise promise) {
        try {
            PayTask payTask = new PayTask(getCurrentActivity());
            promise.resolve(payTask.getVersion());
        } catch (Exception e) {
            promise.reject("ALIPAY_VERSION_ERROR", "获取版本失败: " + e.getMessage(), e);
        }
    }

    /**
     * 将 Java Map 转换为 RN WritableMap
     */
    private WritableMap getWritableMap(Map<String, String> map) {
        WritableMap writableMap = Arguments.createMap();
        for (Map.Entry<String, String> entry : map.entrySet()) {
            writableMap.putString(entry.getKey(), entry.getValue());
        }
        return writableMap;
    }
}
