import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import ProductList from './components/ProductList.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import Cart from './components/Cart.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import Footer from './components/Footer.jsx'
import { createOrder } from './api.js'
import { useCart } from './context/CartContext.js'
import { useCatalog } from './context/CatalogContext.js'
import { filterProducts, sortProducts } from './utils/catalog.js'
import { formatPrice } from './utils/format.js'
import { calculateDiscount } from './utils/promo.js'
import './App.css'

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

function App() {
  const { products, status, error: loadError, retry } = useCatalog()
  const {
    lines: cartLines,
    count: cartCount,
    total: cartTotal,
    getQuantity,
    addToCart,
    changeQuantity,
    setQuantity,
    removeFromCart,
    clearCart,
  } = useCart()

  const [filters, setFilters] = useState(initialFilters)
  const [selectedId, setSelectedId] = useState(null)
  const [isCheckout, setIsCheckout] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lastOrder, setLastOrder] = useState(null)

  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  useEffect(() => {
    document.title = cartCount > 0 ? `(${cartCount}) ТехноМаркет` : 'ТехноМаркет'
  }, [cartCount])

  function updateFilter(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  function handleAddToCart(productId) {
    addToCart(productId)
    setLastOrder(null)
  }

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    const discount = calculateDiscount(cartTotal, customer.promo)
    try {
      const order = await createOrder({
        customer,
        items: cartLines.map((line) => ({
          productId: line.productId,
          title: line.product.title,
          price: line.product.price,
          quantity: line.quantity,
        })),
        discount,
        total: cartTotal - discount,
        createdAt: new Date().toISOString(),
      })
      setLastOrder(order)
      clearCart()
      setIsCheckout(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Header />
      <main className="layout">
        <div>
          {status === 'loading' && <p className="empty">Загрузка каталога…</p>}
          {status === 'error' && (
            <div className="load-error">
              <p>Не удалось загрузить каталог. {loadError}</p>
              <button type="button" onClick={retry}>
                Повторить
              </button>
            </div>
          )}
          {status === 'success' && (
            <>
              {selectedId !== null && (
                <ProductDetails
                  productId={selectedId}
                  inCart={getQuantity(selectedId)}
                  onAdd={handleAddToCart}
                  onClose={() => setSelectedId(null)}
                />
              )}
              <Filters
                filters={filters}
                categories={categories}
                onChange={updateFilter}
                onReset={() => setFilters(initialFilters)}
              />
              <p className="results-count">
                Найдено {visibleProducts.length} из {products.length}
              </p>
              <ProductList
                products={visibleProducts}
                onSelect={setSelectedId}
                onResetFilters={() => setFilters(initialFilters)}
              />
            </>
          )}
        </div>
        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}! Заказ №{lastOrder.id} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}
          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
              isSubmitting={isSubmitting}
              submitError={submitError}
              onSubmit={placeOrder}
              onCancel={() => setIsCheckout(false)}
            />
          ) : (
            <Cart
              lines={cartLines}
              total={cartTotal}
              onChangeQuantity={changeQuantity}
              onSetQuantity={setQuantity}
              onRemove={removeFromCart}
              onClear={() => {
                clearCart()
                setIsCheckout(false)
              }}
              onCheckout={() => setIsCheckout(true)}
            />
          )}
        </aside>
      </main>
      <Footer shopName="ТехноМаркет" year={new Date().getFullYear()} />
    </>
  )
}

export default App
