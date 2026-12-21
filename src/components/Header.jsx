import { Link, NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
  const { products, inStockCount } = useCatalog()
  const { count, total } = useCart()
  const { user, logout } = useAuth()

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
        {user ? (
          <>
            <NavLink to="/orders">Мои заказы</NavLink>
            <span className="nav-user">{user.username}</span>
            <button type="button" className="nav-logout" onClick={logout}>
              Выйти
            </button>
          </>
        ) : (
          <NavLink to="/login">Войти</NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header
