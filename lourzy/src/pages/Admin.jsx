import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Users, ShoppingBag,
  TrendingUp, Plus, Trash2, Edit, Check, X,
  ChevronRight, AlertCircle, Shield, Eye, EyeOff
} from 'lucide-react'
import { useAuth, useToast } from '../context/AppContext'
import { usersDB, ordersDB, productsDB } from '../utils/storage'
import styles from './Admin.module.css'

// ── Overview ─────────────────────────────────────────────────────────────────
function Overview({ stats }) {
  return (
    <div className={styles.overview}>
      <div className={styles.statsGrid}>
        {[
          { label: 'Total revenue', value: `R ${stats.revenue.toLocaleString()}`, icon: TrendingUp, color: 'accent' },
          { label: 'Total orders', value: stats.orders, icon: ShoppingBag, color: 'blue' },
          { label: 'Customers', value: stats.customers, icon: Users, color: 'green' },
          { label: 'Products', value: stats.products, icon: Package, color: 'purple' },
        ].map((s, i) => (
          <div key={i} className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles[`statIcon_${s.color}`]}`}>
              <s.icon size={18} />
            </div>
            <div className={styles.statValue}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.twoCol}>
        {/* Recent orders */}
        <div className="card">
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Recent orders</h3>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 && (
                <tr><td colSpan={4} style={{color:'var(--muted)', textAlign:'center'}}>No orders yet</td></tr>
              )}
              {stats.recentOrders.slice(0,5).map(o => (
                <tr key={o.id}>
                  <td className="mono" style={{fontSize:'11px'}}>{o.id}</td>
                  <td>{o.userName}</td>
                  <td className="mono">R {o.total.toLocaleString()}</td>
                  <td><span className={`badge ${STATUS_MAP[o.status] || 'badge-neutral'}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Low stock */}
        <div className="card">
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Stock alerts</h3>
          </div>
          {stats.lowStock.length === 0 ? (
            <p style={{fontSize:'13px', color:'var(--muted)'}}>All products well stocked.</p>
          ) : stats.lowStock.map(p => (
            <div key={p.id} className={styles.alertRow}>
              <AlertCircle size={14} style={{color:'var(--warning)', flexShrink:0}} />
              <span style={{fontSize:'13px', color:'var(--light)', flex:1}}>{p.name}</span>
              <span className="badge badge-warning">{p.stock} left</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Orders ────────────────────────────────────────────────────────────────────
const STATUS_MAP = { pending:'badge-warning', processing:'badge-accent', shipped:'badge-success', delivered:'badge-success', cancelled:'badge-danger' }
const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

function OrdersPanel() {
  const [orders, setOrders] = useState(ordersDB.getAll())
  const toast = useToast()

  const updateStatus = (id, status) => {
    ordersDB.updateStatus(id, status)
    setOrders(ordersDB.getAll())
    toast(`Order updated to ${status}`, 'success')
  }

  return (
    <div className="card">
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>All orders</h3>
        <span className={styles.count}>{orders.length}</span>
      </div>
      {orders.length === 0 ? (
        <p style={{fontSize:'13px', color:'var(--muted)', padding:'20px 0'}}>No orders yet.</p>
      ) : (
        <div style={{overflowX:'auto'}}>
          <table className="data-table">
            <thead><tr>
              <th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th>
            </tr></thead>
            <tbody>
              {orders.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map(o => (
                <tr key={o.id}>
                  <td className="mono" style={{fontSize:'11px'}}>{o.id}</td>
                  <td>
                    <div style={{fontSize:'13px', color:'var(--white)'}}>{o.userName}</div>
                    <div style={{fontSize:'11px', color:'var(--muted)'}}>{o.userEmail}</div>
                  </td>
                  <td style={{fontSize:'12px'}}>{o.items?.length || 0} item(s)</td>
                  <td className="mono">R {o.total.toLocaleString()}</td>
                  <td style={{fontSize:'12px'}}>{new Date(o.createdAt).toLocaleDateString('en-ZA')}</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={e => updateStatus(o.id, e.target.value)}
                      style={{width:'auto', padding:'5px 10px', fontSize:'12px'}}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── Products ──────────────────────────────────────────────────────────────────
function ProductsPanel() {
  const [products, setProducts] = useState(productsDB.getAll())
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const toast = useToast()
  const CATEGORIES = ['Tops', 'Bottoms', 'Co-ords']
  const ALL_SIZES = ['XS','S','M','L','XL','XXL']

  const blank = { name:'', category:'Tops', price:'', stock:'', description:'', sizes: ALL_SIZES }
  const [form, setForm] = useState(blank)

  const refresh = () => setProducts(productsDB.getAll())

  const startEdit = (p) => {
    setForm({ name: p.name, category: p.category, price: p.price, stock: p.stock, description: p.description, sizes: p.sizes })
    setEditId(p.id)
    setShowForm(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.price) { toast('Name and price required', 'error'); return }
    const data = { ...form, price: Number(form.price), stock: Number(form.stock) }
    if (editId) {
      productsDB.update(editId, data)
      toast('Product updated', 'success')
    } else {
      productsDB.create(data)
      toast('Product added', 'success')
    }
    setShowForm(false); setEditId(null); setForm(blank); refresh()
  }

  const toggleSize = (s) => {
    setForm(f => ({
      ...f,
      sizes: f.sizes.includes(s) ? f.sizes.filter(x => x !== s) : [...f.sizes, s]
    }))
  }

  const del = (id) => {
    if (!window.confirm('Delete this product?')) return
    productsDB.delete(id); refresh(); toast('Product deleted', 'success')
  }

  const toggle = (id, active) => {
    productsDB.update(id, { active: !active }); refresh()
    toast(`Product ${!active ? 'activated' : 'hidden'}`, 'info')
  }

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'20px'}}>
      <div className="card">
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Products</h3>
          <button className="btn btn-accent" style={{fontSize:'11px', padding:'8px 16px'}} onClick={() => { setShowForm(!showForm); setEditId(null); setForm(blank) }}>
            <Plus size={14} /> {showForm && !editId ? 'Cancel' : 'Add product'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className={styles.productForm}>
            <div className={styles.formRow}>
              <div className={styles.fGroup}>
                <label className={styles.fLabel}>Product name</label>
                <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. The Utility Tee" required />
              </div>
              <div className={styles.fGroup}>
                <label className={styles.fLabel}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.formRow}>
              <div className={styles.fGroup}>
                <label className={styles.fLabel}>Price (R)</label>
                <input type="number" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} placeholder="420" required />
              </div>
              <div className={styles.fGroup}>
                <label className={styles.fLabel}>Stock quantity</label>
                <input type="number" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} placeholder="24" />
              </div>
            </div>
            <div className={styles.fGroup}>
              <label className={styles.fLabel}>Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Fabric, fit, care instructions..." rows={3} />
            </div>
            <div className={styles.fGroup}>
              <label className={styles.fLabel}>Available sizes</label>
              <div className={styles.sizeToggle}>
                {ALL_SIZES.map(s => (
                  <button type="button" key={s} className={`${styles.sizeChip} ${form.sizes.includes(s) ? styles.sizeChipActive : ''}`} onClick={() => toggleSize(s)}>{s}</button>
                ))}
              </div>
            </div>
            <div style={{display:'flex', gap:'10px'}}>
              <button type="submit" className="btn btn-accent">{editId ? 'Update' : 'Add product'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setShowForm(false); setEditId(null); setForm(blank) }}>Cancel</button>
            </div>
          </form>
        )}

        <table className="data-table" style={{marginTop: showForm ? '24px' : '0'}}>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td style={{color:'var(--white)', fontWeight:500}}>{p.name}</td>
                <td><span className="badge badge-neutral">{p.category}</span></td>
                <td className="mono">R {p.price.toLocaleString()}</td>
                <td>
                  <span className={p.stock < 5 ? 'text-danger' : p.stock < 10 ? 'text-warning' : 'text-success'} style={{fontFamily:'var(--font-mono)'}}>
                    {p.stock}
                  </span>
                </td>
                <td>
                  <span className={`badge ${p.active ? 'badge-success' : 'badge-neutral'}`}>{p.active ? 'Active' : 'Hidden'}</span>
                </td>
                <td>
                  <div style={{display:'flex', gap:'8px'}}>
                    <button className="btn btn-ghost" style={{padding:'5px 10px'}} onClick={() => startEdit(p)}><Edit size={13} /></button>
                    <button className="btn btn-ghost" style={{padding:'5px 10px'}} onClick={() => toggle(p.id, p.active)} title={p.active ? 'Hide' : 'Show'}>
                      {p.active ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button className="btn btn-danger" style={{padding:'5px 10px'}} onClick={() => del(p.id)}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Customers ─────────────────────────────────────────────────────────────────
function CustomersPanel() {
  const [users, setUsers] = useState(usersDB.getAll().filter(u => u.role !== 'admin'))
  const toast = useToast()

  const del = (id) => {
    if (!window.confirm('Delete this customer account? This also removes their order history.')) return
    usersDB.delete(id)
    setUsers(usersDB.getAll().filter(u => u.role !== 'admin'))
    toast('Customer deleted', 'success')
  }

  return (
    <div className="card">
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>Customers</h3>
        <span className={styles.count}>{users.length}</span>
      </div>
      <div style={{overflowX:'auto'}}>
        <table className="data-table">
          <thead><tr>
            <th>Name</th><th>Email</th><th>Phone</th><th>Verified</th><th>POPIA</th><th>Joined</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan={7} style={{color:'var(--muted)', textAlign:'center'}}>No customers yet</td></tr>}
            {users.map(u => (
              <tr key={u.id}>
                <td style={{color:'var(--white)'}}>{u.firstName} {u.lastName}</td>
                <td style={{fontSize:'12px'}}>{u.email}</td>
                <td style={{fontSize:'12px'}}>{u.phone || '—'}</td>
                <td>{u.verified ? <span className="badge badge-success">Yes</span> : <span className="badge badge-danger">No</span>}</td>
                <td>{u.consentPOPIA ? <span className="badge badge-success"><Check size={10} /> Consent</span> : <span className="badge badge-danger"><X size={10} /> No consent</span>}</td>
                <td style={{fontSize:'12px'}}>{new Date(u.createdAt).toLocaleDateString('en-ZA')}</td>
                <td>
                  <button className="btn btn-danger" style={{padding:'5px 10px'}} onClick={() => del(u.id)}><Trash2 size={13} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'orders', label: 'Orders', icon: ShoppingBag },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'customers', label: 'Customers', icon: Users },
]

export default function Admin() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!user || !isAdmin) navigate('/login')
  }, [user, isAdmin])

  if (!user || !isAdmin) return null

  const allOrders = ordersDB.getAll()
  const allUsers = usersDB.getAll().filter(u => u.role !== 'admin')
  const allProducts = productsDB.getAll()

  const stats = {
    revenue: allOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0),
    orders: allOrders.length,
    customers: allUsers.length,
    products: allProducts.filter(p => p.active).length,
    recentOrders: [...allOrders].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    lowStock: allProducts.filter(p => p.stock < 5 && p.active),
  }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        {/* Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <div className={styles.sidebarLogo}>LOU'RZY</div>
            <div className={styles.sidebarSub}>Admin portal</div>
          </div>
          <nav className={styles.nav}>
            {TABS.map(t => (
              <button key={t.key} className={`${styles.navItem} ${activeTab === t.key ? styles.navActive : ''}`} onClick={() => setActiveTab(t.key)}>
                <t.icon size={16} />
                {t.label}
                <ChevronRight size={13} className={styles.navArrow} />
              </button>
            ))}
          </nav>
          <div className={styles.sidebarFooter}>
            <Shield size={13} style={{color:'var(--accent)'}} />
            <span>POPIA compliant</span>
          </div>
        </div>

        {/* Content */}
        <div className={styles.content}>
          <div className={styles.contentHeader}>
            <h1 className={styles.contentTitle}>{TABS.find(t => t.key === activeTab)?.label}</h1>
            <div className={styles.adminBadge}>
              <Shield size={12} /> Admin: {user.firstName}
            </div>
          </div>
          {activeTab === 'overview' && <Overview stats={stats} />}
          {activeTab === 'orders' && <OrdersPanel />}
          {activeTab === 'products' && <ProductsPanel />}
          {activeTab === 'customers' && <CustomersPanel />}
        </div>
      </div>
    </div>
  )
}
