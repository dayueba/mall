export interface PaymentConfig {
  alipayAppId?: string;
  alipayPrivateKey?: string;
  wechatMchId?: string;
  wechatApiKey?: string;
  callbackHost?: string;
}

export const loadPaymentConfig = (): PaymentConfig => ({
  alipayAppId: process.env.ALIPAY_APP_ID,
  alipayPrivateKey: process.env.ALIPAY_PRIVATE_KEY,
  wechatMchId: process.env.WECHAT_MCH_ID,
  wechatApiKey: process.env.WECHAT_API_KEY,
  callbackHost: process.env.PAYMENT_CALLBACK_HOST
});

