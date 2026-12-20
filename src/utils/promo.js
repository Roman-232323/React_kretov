export const VALID_PROMO_CODE = 'STUDENT10'

export function isPromoValid(code) {
  return code.trim().toUpperCase() === VALID_PROMO_CODE
}

export function calculateDiscount(total, code) {
  if (!isPromoValid(code)) {
    return 0
  }
  return Math.round(total * 0.1)
}
