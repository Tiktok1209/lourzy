import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Package, User, Lock, Shield, LogOut, ChevronRight } from 'lucide-react'
import { useAuth, useToast } from '../context/AppContext'
import { ordersDB, usersDB, hashPassword } from '../utils/storage'
import styles from './Account.module.css'

const STATUS_BADGES = {
  pending: 'badge-warning',
  processing: 'badge-accent',
  shipped: 'badge-success',
  delivered: 'badge-success',
  cancelled: 'badge-danger',
}

function Orders({ user }) {
  const orders = ordersDB.getByUser(user.id)
  if (orders.length === 0) return (
    <div className={styles.empty}>
      <Package size={40} style={{color:'var(--border2)', strokeWidth:1}} />
      <p>No orders yet.</p>
      <Link to="/shop" className="btn btn-accent" style={{marginTop:'12px'}}>Start shopping</Link>
    </div>
  )
  return (
    <div className={styles.orderList}>
      {orders.map(o => (
        <div key={o.id} className={styles.orderCard}>
          <div className={styles.orderHeader}>
            <div>
              <div className={styles.orderId}>{o.id}</div>
              <div className={styles.orderDate}>{new Date(o.createdAt).toLocaleDateString('en-ZA', {day:'numeric',month:'short',year:'numeric'})}</div>
            </div>
            <div className={styles.orderRight}>
              <span className={`badge ${STATUS_BADGES[o.status] || 'badge-neutral'}`}>{o.status}</span>
              <div className={styles.orderTotal}>R {o.total.toLocaleString()}</div>
            </div>
          </div>
          <div className={styles.orderItems}>
            {o.items.map((item, i) => (
              <div key={i} className={styles.orderItem}>
                <span>{item.name}</span>
                <span className={styles.orderItemMeta}>Size {item.size} · Qty {item.qty} · R {item.price.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Profile({ user, toast, refreshUser }) {
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, phone: user.phone || '' })
  const [saving, setSaving] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    await new Promise(r => setTimeout(r, 400))
    usersDB.update(user.id, form)
    refreshUser()
    setSaving(false)
    toast('Profile updated', 'success')
  }

  return (
    <form onSubmit={save} className={styles.profileForm}>
      <div className={styles.row}>
        <div className={styles.formGroup}>
          <label className={styles.label}>First name</label>
          <input value={form.firstName} onChange={e => setForm(f => ({...f, firstName: e.target.value}))} />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>Last name</label>
          <input value={form.lastName} onChange={e => setForm(f => ({...f, lastName: e.target.value}))} />
        </div>
      </div>
      <div className={styles.formGroup}>
        <label className={styles.label}>Email</label>
        <input value={user.email} disabled style={{opacity:0.5}} />
        <span className="form-hint">Email cannot be changed. Contact support.</span>
      </div>
      <div className={styles.formGroup}>
        <label className={styles.label}>Phone number</label>
        <input value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="+27 83 123 4567" />
      </div>
      <button type="submit" className="btn btn-accent" disabled={saving}>
        {saving ? <span className="spinner" /> : 'Save changes'}
      </button>
    </form>
  )
}

function Privacy({ user, toast }) {
  const handleDataRequest = (type) => {
    toast(`${type} request submitted. We'll respond within 30 days per POPIA.`, 'info')
  }
  const handleDelete = () => {
    if (window.confirm('Are you sure? This permanently deletes your account and all associated data.')) {
      usersDB.delete(user.id)
      toast('Account deleted. Goodbye.', 'info')
      sessionStorage.removeItem('lourzy_user')
      window.location.href = '/'
    }
  }
  return (
    <div className={styles.privacy}>
      <div className="card" style={{marginBottom:'16px'}}>
        <div style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'16px'}}>
          <Shield size={18} style={{color:'var(--accent)'}} />
          <h3 style={{fontSize:'16px', color:'var(--white)'}}>Your POPIA rights</h3>
        </div>
        <p style={{fontSize:'13px', color:'var(--muted)', lineHeight:1.7, marginBottom:'20px'}}>
          Under the Protection of Personal Information Act (POPIA), you have the right to access, correct, and delete your personal data. You may also object to its processing or request restriction.
        </p>
        <div style={{display:'flex', flexWrap:'wrap', gap:'10px'}}>
          <button className="btn btn-ghost" onClick={() => handleDataRequest('Data access')}>Request my data</button>
          <button className="btn btn-ghost" onClick={() => handleDataRequest('Data correction')}>Request correction</button>
          <button className="btn btn-ghost" onClick={() => handleDataRequest('Processing restriction')}>Restrict processing</button>
        </div>
      </div>
      <div className="card">
        <h3 style={{fontSize:'16px', color:'var(--danger)', marginBottom:'12px'}}>Danger zone</h3>
        <p style={{fontSize:'13px', color:'var(--muted)', marginBottom:'16px'}}>Permanently delete your account and all your data. This cannot be undone.</p>
        <button className="btn btn-danger" onClick={handleDelete}>Delete my account</button>
      </div>
    </div>
  )
}

const TABS = [
  { key: 'orders', label: 'My orders', icon: Package },
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'privacy', label: 'Privacy & data', icon: Shield },
]

export default function Account() {
  const { user, logout, refreshUser } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState(location.pathname.includes('profile') ? 'profile' : 'orders')

  if (!user) {
    navigate('/login')
    return null
  }

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.sidebar}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}>{user.firstName[0]}{user.lastName[0]}</div>
            <div className={styles.userName}>{user.firstName} {user.lastName}</div>
            <div className={styles.userEmail}>{user.email}</div>
          </div>
          <nav className={styles.nav}>
            {TABS.map(t => (
              <button key={t.key} className={`${styles.navItem} ${activeTab === t.key ? styles.navActive : ''}`} onClick={() => setActiveTab(t.key)}>
                <t.icon size={16} />
                {t.label}
                <ChevronRight size={14} className={styles.navArrow} />
              </button>
            ))}
            <div className={styles.navDivider} />
            <button className={`${styles.navItem} ${styles.navDanger}`} onClick={handleLogout}>
              <LogOut size={16} /> Sign out
            </button>
          </nav>
        </div>
        <div className={styles.content}>
          <div className={styles.contentTitle}>
            {TABS.find(t => t.key === activeTab)?.label}
          </div>
          {activeTab === 'orders' && <Orders user={user} />}
          {activeTab === 'profile' && <Profile user={user} toast={toast} refreshUser={refreshUser} />}
          {activeTab === 'privacy' && <Privacy user={user} toast={toast} />}
        </div>
      </div>
    </div>
  )
}
