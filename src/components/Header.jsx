import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
  const { products, inStockCount } = useCatalog()
  const { count, total } = useCart()

  return (
    <header className="header">
      <div>
        <h1>ТехноМаркет</h1>
        <p>
          Товаров в каталоге: {products.length} (в наличии: {inStockCount})
        </p>
      </div>
      <div className="header-cart">
        {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(total)}` : 'Корзина пуста'}
      </div>
    </header>
  )
}

export default Header
