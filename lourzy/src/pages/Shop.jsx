import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, Search } from 'lucide-react'
import { productsDB } from '../utils/storage'
import ProductCard from '../components/ProductCard'
import styles from './Shop.module.css'

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Co-ords']
const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A–Z' },
]

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')

  const catParam = searchParams.get('cat') || 'All'
  const [activeCat, setActiveCat] = useState(catParam)

  useEffect(() => {
    setActiveCat(searchParams.get('cat') || 'All')
  }, [searchParams])

  useEffect(() => {
    let all = productsDB.getActive()
    if (activeCat !== 'All') all = all.filter(p => p.category === activeCat)
    if (search) all = all.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    switch (sort) {
      case 'price_asc': all.sort((a,b) => a.price - b.price); break
      case 'price_desc': all.sort((a,b) => b.price - a.price); break
      case 'name': all.sort((a,b) => a.name.localeCompare(b.name)); break
    }
    setProducts(all)
  }, [activeCat, search, sort])

  const handleCat = (cat) => {
    setActiveCat(cat)
    if (cat === 'All') setSearchParams({})
    else setSearchParams({ cat })
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerInner}>
          <div>
            <div className={styles.eyebrow}>Lou'rzy collection</div>
            <h1 className={styles.title}>Shop all</h1>
          </div>
          <div className={styles.subtitle}>{products.length} piece{products.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      <div className={styles.inner}>
        {/* Filters */}
        <div className={styles.filters}>
          <div className={styles.catFilter}>
            {CATEGORIES.map(c => (
              <button
                key={c}
                className={`${styles.catBtn} ${activeCat === c ? styles.catActive : ''}`}
                onClick={() => handleCat(c)}
              >{c}</button>
            ))}
          </div>
          <div className={styles.rightFilters}>
            <div className={styles.searchWrap}>
              <Search size={14} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.sortWrap}>
              <SlidersHorizontal size={14} style={{color:'var(--muted)'}} />
              <select value={sort} onChange={e => setSort(e.target.value)} className={styles.sort}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        {products.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyNum}>∅</div>
            <div>No products found</div>
            <button className="btn btn-ghost" onClick={() => { setSearch(''); handleCat('All') }}>Clear filters</button>
          </div>
        ) : (
          <div className={styles.grid}>
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
