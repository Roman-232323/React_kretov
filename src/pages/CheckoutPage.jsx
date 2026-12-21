import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { createOrder } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { calculateDiscount } from '../utils/promo.js'

function CheckoutPage() {
  const { lines, total, clearCart } = useCart()
  const { status } = useCatalog()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedOrderId, setPlacedOrderId] = useState(null)

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    const discount = calculateDiscount(total, customer.promo)
    const promoNote = discount > 0 ? `Промокод: ${customer.promo.trim().toUpperCase()}` : ''
    const comment = [customer.comment.trim(), promoNote].filter(Boolean).join('. ')

    try {
      const order = await createOrder({
        full_name: customer.name,
        phone: customer.phone,
        address: customer.delivery === 'courier' ? customer.address : 'Самовывоз',
        comment,
        items: lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
        })),
      })
      setPlacedOrderId(order.id)
      clearCart()
    } catch (error) {
      setSubmitError(error.message)
      setIsSubmitting(false)
    }
  }

  if (placedOrderId !== null) {
    return <Navigate to={`/orders/${placedOrderId}`} replace state={{ justPlaced: true }} />
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  if (lines.length === 0) {
    return <Navigate to="/cart" replace />
  }

  return (
    <div className="narrow">
      <CheckoutForm
        total={total}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={placeOrder}
        onCancel={() => navigate('/cart')}
      />
    </div>
  )
}

export default CheckoutPage
