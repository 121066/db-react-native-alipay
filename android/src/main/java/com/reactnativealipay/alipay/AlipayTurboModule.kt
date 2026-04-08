package com.reactnativealipay.alipay

/**
 * 支付宝 TurboModule - 新架构版本
 */

import com.alipay.sdk.app.AuthTask
import com.alipay.sdk.app.PayTask
import com.alipay.sdk.app.EnvUtils
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableNativeMap
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.turbomodule.core.interfaces.TurboModule

@ReactModule(name = AlipayTurboModule.NAME)
class AlipayTurboModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), TurboModule {

    companion object {
        const val NAME = "AlipayTurboModule"
    }

    override fun getName(): String = NAME

    @ReactMethod
    fun alipay(orderInfo: String, promise: Promise) {
        Thread {
            try {
                val alipay = PayTask(currentActivity)
                val result = alipay.payV2(orderInfo, true)
                promise.resolve(mapToWritableMap(result))
            } catch (e: Exception) {
                promise.reject("ALIPAY_PAY_ERROR", "支付调用失败: ${e.message}", e)
            }
        }.start()
    }

    @ReactMethod
    fun authInfo(authInfo: String, promise: Promise) {
        Thread {
            try {
                val authTask = AuthTask(currentActivity)
                val result = authTask.authV2(authInfo, true)
                promise.resolve(mapToWritableMap(result))
            } catch (e: Exception) {
                promise.reject("ALIPAY_AUTH_ERROR", "授权调用失败: ${e.message}", e)
            }
        }.start()
    }

    @ReactMethod
    fun setAlipayScheme(scheme: String) {
        android.util.Log.d("AlipayTurboModule", "setAlipayScheme: $scheme (Android 端无需处理)")
    }

    @ReactMethod
    fun setAlipaySandbox(isSandbox: Boolean) {
        if (isSandbox) {
            EnvUtils.setEnv(EnvUtils.EnvEnum.SANDBOX)
        } else {
            EnvUtils.setEnv(EnvUtils.EnvEnum.ONLINE)
        }
        android.util.Log.d("AlipayTurboModule", "setAlipaySandbox: $isSandbox")
    }

    @ReactMethod
    fun getVersion(promise: Promise) {
        try {
            val payTask = PayTask(currentActivity)
            promise.resolve(payTask.version)
        } catch (e: Exception) {
            promise.reject("ALIPAY_VERSION_ERROR", "获取版本失败: ${e.message}", e)
        }
    }

    private fun mapToWritableMap(map: Map<String, String>): WritableMap {
        val writableMap = WritableNativeMap()
        for ((key, value) in map) {
            writableMap.putString(key, value)
        }
        return writableMap
    }
}
