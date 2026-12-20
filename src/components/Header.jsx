import { Link, NavLink } from 'react-router'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
  const { products, inStockCount } = useCatalog()
  const { count, total } = useCart()

  return (
    <header className="header">
      <div>
        <Link to="/" className="brand">
          ТехноМаркет
        </Link>
        <p>
          Товаров в каталоге: {products.length} (в наличии: {inStockCount})
        </p>
      </div>
      <nav className="nav">
        <NavLink to="/" end>
          Каталог
        </NavLink>
        <NavLink to="/cart">
          {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(total)}` : 'Корзина'}
        </NavLink>
      </nav>
    </header>
  )
}

export default Header
