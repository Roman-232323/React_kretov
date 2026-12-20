import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { useCart } from '../context/CartContext.js'

function Layout() {
  const { pathname } = useLocation()
  const { count } = useCart()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    document.title = count > 0 ? `(${count}) ТехноМаркет` : 'ТехноМаркет'
  }, [count])

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer shopName="ТехноМаркет" year={new Date().getFullYear()} />
    </>
  )
}

export default Layout
