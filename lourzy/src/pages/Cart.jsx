import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart, useAuth, useToast } from '../context/AppContext'
import { ordersDB } from '../utils/storage'
import styles from './Cart.module.css'

export default function Cart() {
  const { items, removeItem, updateQty, clearCart, total } = useCart()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const shipping = total >= 800 ? 0 : total >= 400 ? 80 : 120
  const grandTotal = total + shipping

  const handleCheckout = () => {
    if (!user) { toast('Please sign in to checkout', 'error'); navigate('/login'); return }
    const order = ordersDB.create({
      userId: user.id,
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`,
      items: items.map(i => ({ productId: i.product.id, name: i.product.name, size: i.size, qty: i.qty, price: i.product.price })),
      subtotal: total,
      shipping,
      total: grandTotal,
    })
    clearCart()
    toast(`Order ${order.id} placed successfully!`, 'success')
    navigate('/account')
  }

  if (items.length === 0) return (
    <div className={styles.empty}>
      <ShoppingBag size={48} style={{color:'var(--border2)', strokeWidth:1}} />
      <h2 className={styles.emptyTitle}>Your bag is empty</h2>
      <p className="text-muted">Add some pieces to get started.</p>
      <Link to="/shop" className="btn btn-accent" style={{marginTop:'20px'}}>Shop now <ArrowRight size={14} /></Link>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.title}>Your bag</h1>
          <span className="text-muted" style={{fontSize:'13px'}}>{items.length} item{items.length !== 1 ? 's' : ''}</span>
        </div>

        <div className={styles.grid}>
          {/* Items */}
          <div className={styles.items}>
            {items.map(item => (
              <div key={item.key} className={styles.item}>
                <div className={styles.itemImage}>
                  <span style={{fontFamily:'var(--font-display)', fontSize:'24px', color:'var(--border2)'}}>
                    {item.product.category === 'Tops' ? '01' : item.product.category === 'Bottoms' ? '02' : '03'}
                  </span>
                </div>
                <div className={styles.itemInfo}>
                  <div className={styles.itemName}>{item.product.name}</div>
                  <div className={styles.itemMeta}>
                    <span className="badge badge-neutral">{item.size}</span>
                    <span className="text-muted" style={{fontSize:'12px'}}>{item.product.category}</span>
                  </div>
                </div>
                <div className={styles.itemQty}>
                  <button onClick={() => updateQty(item.key, item.qty - 1)} className={styles.qtyBtn}><Minus size={12} /></button>
                  <span className={styles.qtyVal}>{item.qty}</span>
                  <button onClick={() => updateQty(item.key, item.qty + 1)} className={styles.qtyBtn}><Plus size={12} /></button>
                </div>
                <div className={styles.itemPrice}>R {(item.product.price * item.qty).toLocaleString()}</div>
                <button onClick={() => removeItem(item.key)} className={styles.removeBtn}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className={styles.summary}>
            <div className="card">
              <h3 className={styles.summaryTitle}>Order summary</h3>
              <div className={styles.summaryRows}>
                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>R {total.toLocaleString()}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Shipping</span>
                  <span>{shipping === 0 ? <span className="text-success">Free</span> : `R ${shipping}`}</span>
                </div>
                {shipping > 0 && (
                  <div className={styles.freeShippingNote}>
                    Add R {(800 - total).toLocaleString()} more for free shipping
                  </div>
                )}
              </div>
              <div className={styles.divider} />
              <div className={`${styles.summaryRow} ${styles.total}`}>
                <span>Total</span>
                <span>R {grandTotal.toLocaleString()}</span>
              </div>
              <button className="btn btn-accent" style={{width:'100%', marginTop:'20px'}} onClick={handleCheckout}>
                {user ? 'Place order' : 'Sign in to checkout'} <ArrowRight size={14} />
              </button>
              <p className={styles.disclaimer}>
                By placing an order, you agree to our <Link to="/terms">terms of service</Link> and <Link to="/privacy">privacy policy</Link>. Your data is processed in accordance with POPIA.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
