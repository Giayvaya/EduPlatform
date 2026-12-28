import { L } from './lang.js'

/** The ways to pay. The ids are the ones the server accepts (server/learning.js). Card numbers are never asked for here. */
export const PAYMENT_METHODS = [
  { id: 'visa', name: 'Visa', badge: 'VISA', description: L('ဘဏ်ကတ်', 'Credit or debit card', '신용·체크카드') },
  { id: 'mastercard', name: 'Mastercard', badge: 'MC', description: L('ဘဏ်ကတ်', 'Credit or debit card', '신용·체크카드') },
  { id: 'mpu', name: 'MPU', badge: 'MPU', description: L('ပြည်တွင်းသုံး ဘဏ်ကတ်', 'Myanmar bank card', '미얀마 국내 카드') },
  { id: 'kbzpay', name: 'KBZPay', badge: 'KPAY', description: L('မိုဘိုင်းပိုက်ဆံအိတ်', 'Mobile wallet', '모바일 간편결제') },
]

export const findPaymentMethod = (id) => PAYMENT_METHODS.find((item) => item.id === id)
