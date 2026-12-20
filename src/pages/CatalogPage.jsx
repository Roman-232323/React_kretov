import { useState } from 'react'
import CatalogStatus from '../components/CatalogStatus.jsx'
import Filters from '../components/Filters.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import { filterProducts, sortProducts } from '../utils/catalog.js'

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

function CatalogPage() {
  const { products, status } = useCatalog()
  const [filters, setFilters] = useState(initialFilters)

  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  function updateFilter(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  return (
    <>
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
        onResetFilters={() => setFilters(initialFilters)}
      />
    </>
  )
}

export default CatalogPage
