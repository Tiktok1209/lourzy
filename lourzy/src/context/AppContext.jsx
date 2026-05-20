import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { usersDB, verifyPassword } from '../utils/storage'

const AuthContext = createContext(null)
const ToastContext = createContext(null)
const CartContext = createContext(null)

// ── Toast ────────────────────────────────────────────────────────────────────
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const add = useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000)
  }, [])
  return (
    <ToastContext.Provider value={add}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
export const useToast = () => useContext(ToastContext)

// ── Cart ─────────────────────────────────────────────────────────────────────
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lourzy_cart') || '[]') } catch { return [] }
  })
  useEffect(() => { localStorage.setItem('lourzy_cart', JSON.stringify(items)) }, [items])

  const addItem = (product, size, qty = 1) => {
    setItems(prev => {
      const key = `${product.id}_${size}`
      const existing = prev.find(i => i.key === key)
      if (existing) return prev.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i)
      return [...prev, { key, product, size, qty }]
    })
  }
  const removeItem = (key) => setItems(prev => prev.filter(i => i.key !== key))
  const updateQty = (key, qty) => {
    if (qty < 1) return removeItem(key)
    setItems(prev => prev.map(i => i.key === key ? { ...i, qty } : i))
  }
  const clearCart = () => setItems([])
  const total = items.reduce((sum, i) => sum + i.product.price * i.qty, 0)
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}
export const useCart = () => useContext(CartContext)

// ── Auth ─────────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('lourzy_user') || 'null') } catch { return null }
  })

  useEffect(() => {
    usersDB.ensureAdmin()
  }, [])

  const login = (email, password) => {
    const found = usersDB.findByEmail(email)
    if (!found) return { error: 'No account found with this email.' }
    if (!verifyPassword(password, found.password)) return { error: 'Incorrect password.' }
    if (!found.verified) return { error: 'Please verify your email first.', needsVerification: true, email }
    usersDB.updateLastLogin(found.id)
    const safe = { id: found.id, firstName: found.firstName, lastName: found.lastName, email: found.email, role: found.role, phone: found.phone }
    setUser(safe)
    sessionStorage.setItem('lourzy_user', JSON.stringify(safe))
    return { success: true, user: safe }
  }

  const logout = () => {
    setUser(null)
    sessionStorage.removeItem('lourzy_user')
  }

  const refreshUser = () => {
    if (!user) return
    const fresh = usersDB.findById(user.id)
    if (fresh) {
      const safe = { id: fresh.id, firstName: fresh.firstName, lastName: fresh.lastName, email: fresh.email, role: fresh.role, phone: fresh.phone }
      setUser(safe)
      sessionStorage.setItem('lourzy_user', JSON.stringify(safe))
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}
export const useAuth = () => useContext(AuthContext)
