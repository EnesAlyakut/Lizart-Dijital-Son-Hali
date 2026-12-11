import 'server-only';
import type { Order } from './types';

// Sağlayıcıdan bağımsız ödeme katmanı.
// Yeni bir sağlayıcı (iyzico, PayTR, Stripe…) eklemek için PaymentProvider arayüzünü uygulayıp
// PROVIDERS listesine ekleyin ve PAYMENT_PROVIDER ortam değişkenini o adla ayarlayın.
// Kart bilgileri hiçbir zaman bu uygulamaya gelmez; ödeme sağlayıcının sayfasında alınır.

export type CheckoutSession = { redirectUrl: string };
export type VerifiedPayment = { orderCode: string; status: 'paid' | 'failed'; ref: string };

export interface PaymentProvider {
  id: string;
  mode: 'test' | 'live';
  label: string;
  /** Ödeme sayfasının adresini üretir. */
  createCheckout(order: Order, siteUrl: string): Promise<CheckoutSession>;
  /** Sağlayıcıdan gelen geri bildirimi (webhook / dönüş) doğrular. Doğrulanamazsa null döner. */
  verify(req: Request): Promise<VerifiedPayment | null>;
}

/** Test sağlayıcısı: gerçek tahsilat yapmaz. Yalnızca akışı denemek içindir. */
const testProvider: PaymentProvider = {
  id: 'test',
  mode: 'test',
  label: 'Test ödemesi (gerçek tahsilat yapılmaz)',
  async createCheckout(order) {
    return { redirectUrl: `/odeme/test/${order.code}` };
  },
  async verify() {
    // Test sağlayıcısı dış geri bildirim almaz; sonuç test ödeme sayfasındaki eylemle belirlenir.
    return null;
  },
};

const PROVIDERS: PaymentProvider[] = [testProvider];

export function activeProvider(): PaymentProvider | null {
  // Yayında sağlayıcı açıkça seçilmelidir; PAYMENT_PROVIDER yoksa ödeme kapalıdır (sipariş formu "sağlayıcı yok" mesajı gösterir).
  // Geliştirmede varsayılan test sağlayıcısıdır. 'test' canlı alan adında kullanılmamalı.
  if (process.env.NODE_ENV === 'production' && !process.env.PAYMENT_PROVIDER) return null;
  const id = process.env.PAYMENT_PROVIDER || 'test';
  return PROVIDERS.find((p) => p.id === id) ?? null;
}


export { formatPrice } from './format';
