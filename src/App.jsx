import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import ProductList from './components/ProductList.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import Cart from './components/Cart.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import Footer from './components/Footer.jsx'
import { createOrder, fetchProducts } from './api.js'
import { filterProducts, sortProducts } from './utils/catalog.js'
import { loadCart, saveCart } from './utils/cartStorage.js'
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
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const [cartItems, setCartItems] = useState(loadCart)
  const [filters, setFilters] = useState(initialFilters)
  const [selectedId, setSelectedId] = useState(null)
  const [isCheckout, setIsCheckout] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lastOrder, setLastOrder] = useState(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = await fetchProducts()
        if (!ignore) {
          setProducts(data)
          setStatus('success')
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(error.message)
          setStatus('error')
        }
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [attempt])

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const inStockCount = products.filter((product) => product.stock > 0).length
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  const cartLines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)

  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  )

  useEffect(() => {
    document.title = cartCount > 0 ? `(${cartCount}) ТехноМаркет` : 'ТехноМаркет'
  }, [cartCount])

  function retryLoad() {
    setStatus('loading')
    setAttempt((prev) => prev + 1)
  }

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function updateFilter(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  function addToCart(productId) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
    setLastOrder(null)
  }

  function changeQuantity(productId, delta) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function setQuantity(productId, rawValue) {
    const product = products.find((p) => p.id === productId)
    if (!product) return
    const parsed = Number.parseInt(rawValue, 10)
    const safeQty = Number.isNaN(parsed)
      ? 1
      : Math.min(Math.max(parsed, 1), product.stock)

    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: safeQty } : item,
      ),
    )
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clearCart() {
    setCartItems([])
    setIsCheckout(false)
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
      setCartItems([])
      setIsCheckout(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Header
        shopName="ТехноМаркет"
        productCount={products.length}
        inStockCount={inStockCount}
        cartCount={cartCount}
        cartTotal={cartTotal}
      />
      <main className="layout">
        <div>
          {status === 'loading' && <p className="empty">Загрузка каталога…</p>}
          {status === 'error' && (
            <div className="load-error">
              <p>Не удалось загрузить каталог. {loadError}</p>
              <button type="button" onClick={retryLoad}>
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
                  onAdd={addToCart}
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
                cartItems={cartItems}
                onAdd={addToCart}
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
              onClear={clearCart}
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
