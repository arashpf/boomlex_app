package com.yourpackagename

import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import ir.cafebazaar.poolakey.Payment
import ir.cafebazaar.poolakey.config.PaymentConfiguration
import ir.cafebazaar.poolakey.config.SecurityCheck
import ir.cafebazaar.poolakey.request.PurchaseRequest
import ir.cafebazaar.poolakey.callback.PurchaseIntentCallback
import ir.cafebazaar.poolakey.callback.ConnectionCallback
import ir.cafebazaar.poolakey.callback.PurchaseQueryCallback
import ir.cafebazaar.poolakey.callback.ConsumeCallback
import android.app.Activity

class PoolakeyModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    
    private var payment: Payment? = null
    private val PURCHASE_REQUEST_CODE = 1001

    override fun getName(): String {
        return "PoolakeyModule"
    }

    @ReactMethod
    fun connect(rsaPublicKey: String, promise: Promise) {
        try {
            val paymentConfiguration = PaymentConfiguration(
                localSecurityCheck = SecurityCheck.Enable(rsaPublicKey = rsaPublicKey)
            )

            payment = Payment(
                context = reactApplicationContext,
                config = paymentConfiguration
            )

            payment?.connect(connectionCallback = object : ConnectionCallback {
                override fun connectionSucceed() {
                    promise.resolve("Connected to Bazaar")
                }

                override fun connectionFailed(throwable: Throwable) {
                    promise.reject("CONNECTION_FAILED", throwable.message, throwable)
                }

                override fun disconnected() {
                    sendEvent("onDisconnected", null)
                }
            })
        } catch (e: Exception) {
            promise.reject("CONNECT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun purchase(productId: String, payload: String?, promise: Promise) {
        val activity = currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "Activity is null")
            return
        }

        if (payment == null) {
            promise.reject("NOT_CONNECTED", "Payment not connected. Call connect() first")
            return
        }

        try {
            val purchaseRequest = PurchaseRequest(
                productId = productId,
                payload = payload ?: "",
                dynamicPriceToken = null
            )

            payment?.purchaseProduct(
                registry = reactApplicationContext as ActivityEventListener,
                activity = activity,
                request = purchaseRequest,
                callback = object : PurchaseIntentCallback {
                    override fun failedToBeginFlow(throwable: Throwable) {
                        promise.reject("PURCHASE_FLOW_FAILED", throwable.message, throwable)
                    }

                    override fun purchaseFlowBegan() {
                        // Purchase flow started, result will come in onActivityResult
                        promise.resolve("Purchase flow started")
                    }
                }
            )
        } catch (e: Exception) {
            promise.reject("PURCHASE_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun consume(purchaseToken: String, promise: Promise) {
        if (payment == null) {
            promise.reject("NOT_CONNECTED", "Payment not connected. Call connect() first")
            return
        }

        try {
            payment?.consumeProduct(
                purchaseToken = purchaseToken,
                callback = object : ConsumeCallback {
                    override fun consumeSucceed(purchaseToken: String) {
                        promise.resolve(purchaseToken)
                    }

                    override fun consumeFailed(throwable: Throwable) {
                        promise.reject("CONSUME_FAILED", throwable.message, throwable)
                    }
                }
            )
        } catch (e: Exception) {
            promise.reject("CONSUME_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun queryPurchases(promise: Promise) {
        if (payment == null) {
            promise.reject("NOT_CONNECTED", "Payment not connected. Call connect() first")
            return
        }

        try {
            payment?.getPurchasedProducts(callback = object : PurchaseQueryCallback {
                override fun querySucceed(purchaseList: List<ir.cafebazaar.poolakey.entity.PurchaseInfo>) {
                    val purchases = Arguments.createArray()
                    purchaseList.forEach { purchase ->
                        val purchaseMap = Arguments.createMap().apply {
                            putString("orderId", purchase.orderId)
                            putString("purchaseToken", purchase.purchaseToken)
                            putString("payload", purchase.payload)
                            putString("packageName", purchase.packageName)
                            putString("purchaseState", purchase.purchaseState.toString())
                            putDouble("purchaseTime", purchase.purchaseTime.toDouble())
                            putString("productId", purchase.productId)
                            putString("originalJson", purchase.originalJson)
                            putString("dataSignature", purchase.dataSignature)
                        }
                        purchases.pushMap(purchaseMap)
                    }
                    promise.resolve(purchases)
                }

                override fun queryFailed(throwable: Throwable) {
                    promise.reject("QUERY_FAILED", throwable.message, throwable)
                }
            })
        } catch (e: Exception) {
            promise.reject("QUERY_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun querySubscriptions(promise: Promise) {
        if (payment == null) {
            promise.reject("NOT_CONNECTED", "Payment not connected. Call connect() first")
            return
        }

        try {
            payment?.getSubscribedProducts(callback = object : PurchaseQueryCallback {
                override fun querySucceed(purchaseList: List<ir.cafebazaar.poolakey.entity.PurchaseInfo>) {
                    val subscriptions = Arguments.createArray()
                    purchaseList.forEach { purchase ->
                        val purchaseMap = Arguments.createMap().apply {
                            putString("orderId", purchase.orderId)
                            putString("purchaseToken", purchase.purchaseToken)
                            putString("payload", purchase.payload)
                            putString("packageName", purchase.packageName)
                            putString("purchaseState", purchase.purchaseState.toString())
                            putDouble("purchaseTime", purchase.purchaseTime.toDouble())
                            putString("productId", purchase.productId)
                            putString("originalJson", purchase.originalJson)
                            putString("dataSignature", purchase.dataSignature)
                        }
                        subscriptions.pushMap(purchaseMap)
                    }
                    promise.resolve(subscriptions)
                }

                override fun queryFailed(throwable: Throwable) {
                    promise.reject("QUERY_FAILED", throwable.message, throwable)
                }
            })
        } catch (e: Exception) {
            promise.reject("QUERY_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun disconnect(promise: Promise) {
        try {
            payment?.disconnect()
            payment = null
            promise.resolve("Disconnected")
        } catch (e: Exception) {
            promise.reject("DISCONNECT_ERROR", e.message, e)
        }
    }

    private fun sendEvent(eventName: String, params: WritableMap?) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }
}
