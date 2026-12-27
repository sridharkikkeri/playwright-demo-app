import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROMO_CODES } from '../data/seedData';
import { OrderRecord } from '../types';
import { ProductIcon } from '../components/ProductIcon';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    appliedPromo,
    orders,
    currentUser,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    placeOrder,
  } = useApp();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [shippingName, setShippingName] = useState(currentUser?.name || 'Playwright MCP');
  const [street, setStreet] = useState('742 Evergreen Terrace, Suite 400');
  const [cityZip, setCityZip] = useState('San Francisco, CA 94107');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const promoObj = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discount = promoObj
    ? promoObj.type === 'percent'
      ? subtotal * (promoObj.value / 100)
      : Math.min(promoObj.value, subtotal)
    : 0;
  const tax = (subtotal - discount) * 0.08;
  const total = Math.max(0, subtotal - discount + tax);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingName.trim() || !street.trim() || !cityZip.trim()) {
      setCheckoutError('Please complete all shipping address fields before placing your order.');
      return;
    }
    setCheckoutError('');
    setSubmitting(true);
    const record = await placeOrder(
      shippingName.trim(),
      `${street.trim()}, ${cityZip.trim()}`,
      paymentMethod
    );
    setSubmitting(false);
    setCompletedOrder(record);
  };

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Shopping Cart</h1>
          <p className="page-subtitle">
            Make sure everything looks right before completing checkout.
          </p>
        </div>

        <Link to="/products" className="btn btn-secondary">
          <ArrowLeft size={16} /> Continue Shopping
        </Link>
      </div>

      {completedOrder && (
        <section
          className="card animate-scale-in"
          role="status"
          data-testid="order-confirmation"
          style={{
            marginBottom: 24,
            borderColor: 'var(--success)',
            background: 'var(--success-soft)',
          }}
        >
          <div className="card-body" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <CheckCircle2 size={28} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>
                Order {completedOrder.id} Confirmed!
              </h2>
              <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Thank you, <strong>{completedOrder.shippingName}</strong>. Your order of{' '}
                <strong>{completedOrder.itemsCount} item(s)</strong> totaling{' '}
                <strong>${completedOrder.total.toFixed(2)}</strong> via{' '}
                <strong>{completedOrder.paymentMethod}</strong> will ship to{' '}
                {completedOrder.shippingAddress}.
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/products')}
                >
                  Shop More Items
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCompletedOrder(null)}
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {detailedItems.length === 0 ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: 52 }}>
          <ShoppingBag
            size={42}
            color="var(--text-muted)"
            style={{ margin: '0 auto 12px', display: 'block' }}
          />
          <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>Your cart is empty</h2>
          <p style={{ margin: '0 0 20px', color: 'var(--text-muted)' }}>
            Explore our catalog and add items to begin checkout.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/products')}
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.55fr) minmax(0, 1fr)',
            gap: 24,
            alignItems: 'start',
          }}
        >
          {/* Cart Items Column */}
          <section className="card" aria-label="Cart line items">
            <div className="card-header">
              <strong style={{ fontSize: '0.95rem' }}>
                Items ({detailedItems.reduce((s, i) => s + i.quantity, 0)})
              </strong>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--danger)' }}
                onClick={clearCart}
              >
                <Trash2 size={14} /> Clear Cart
              </button>
            </div>

            <div>
              {detailedItems.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  data-testid={`cart-item-${item.productId}`}
                  style={{
                    display: 'flex',
                    gap: 16,
                    padding: 20,
                    borderBottom: '1px solid var(--border)',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    style={{
                      width: 78,
                      height: 78,
                      borderRadius: 12,
                      background: item.product.accentBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <ProductIcon name={item.product.iconName} size={36} />
                  </div>

                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{item.product.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      Variant: {item.selectedColor} · ${item.product.price.toFixed(2)} each
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        marginTop: 12,
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid var(--border-strong)',
                          borderRadius: 8,
                          overflow: 'hidden',
                        }}
                      >
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.selectedColor,
                              item.quantity - 1
                            )
                          }
                          style={{
                            width: 30,
                            height: 30,
                            border: 'none',
                            background: 'var(--bg-subtle)',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Minus size={14} />
                        </button>
                        <span
                          data-testid={`cart-qty-${item.productId}`}
                          style={{
                            minWidth: 34,
                            textAlign: 'center',
                            fontWeight: 600,
                            fontSize: '0.88rem',
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.product.name}`}
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.selectedColor,
                              Math.min(item.product.stock, item.quantity + 1)
                            )
                          }
                          style={{
                            width: 30,
                            height: 30,
                            border: 'none',
                            background: 'var(--bg-subtle)',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)' }}
                        aria-label={`Remove ${item.product.name}`}
                        onClick={() => removeFromCart(item.productId, item.selectedColor)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '1.05rem' }}>
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Order Summary & Checkout Column */}
          <aside className="card" aria-label="Order summary and checkout">
            <div className="card-header">
              <strong style={{ fontSize: '0.98rem' }}>Order Summary</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {detailedItems.reduce((s, i) => s + i.quantity, 0)} items
              </span>
            </div>

            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                  <span data-testid="summary-subtotal">${subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>Free</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Estimated Tax (8%)</span>
                  <span data-testid="summary-tax">${tax.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      color: 'var(--success)',
                      fontWeight: 600,
                    }}
                  >
                    <span>Discount ({appliedPromo})</span>
                    <span data-testid="summary-discount">-${discount.toFixed(2)}</span>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: 12,
                    borderTop: '1px solid var(--border)',
                    fontSize: '1.1rem',
                    fontWeight: 700,
                  }}
                >
                  <span>Total</span>
                  <span data-testid="summary-total">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} style={{ marginTop: 18 }}>
                <label htmlFor="promo-code-input" className="form-label" style={{ display: 'block', marginBottom: 6 }}>
                  Promo Code
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="promo-code-input"
                    type="text"
                    className="form-input"
                    placeholder="Try SAVE10 or DUO10"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary">
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <div
                    role="status"
                    style={{
                      marginTop: 6,
                      fontSize: '0.78rem',
                      color: promoFeedback.ok ? 'var(--success)' : 'var(--danger)',
                    }}
                  >
                    {promoFeedback.text}
                  </div>
                )}
                {appliedPromo && (
                  <div style={{ marginTop: 8 }}>
                    <span className="badge badge-success" style={{ gap: 6 }}>
                      <Tag size={12} /> {appliedPromo}
                      <button
                        type="button"
                        aria-label="Remove promo code"
                        onClick={removePromoCode}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'inherit',
                          cursor: 'pointer',
                          padding: 0,
                          display: 'inline-flex',
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  </div>
                )}
              </form>

              {/* Shipping & Payment Form */}
              <form onSubmit={handleCheckout} style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '0.95rem' }}>Shipping & Payment</h3>

                {checkoutError && (
                  <div
                    role="alert"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--danger-soft)',
                      color: 'var(--danger)',
                      fontSize: '0.82rem',
                      marginBottom: 12,
                    }}
                  >
                    {checkoutError}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="ship-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="ship-name"
                    type="text"
                    className="form-input"
                    value={shippingName}
                    onChange={(e) => setShippingName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="ship-street" className="form-label">
                    Street Address
                  </label>
                  <input
                    id="ship-street"
                    type="text"
                    className="form-input"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="ship-city" className="form-label">
                    City, State & ZIP
                  </label>
                  <input
                    id="ship-city"
                    type="text"
                    className="form-input"
                    value={cityZip}
                    onChange={(e) => setCityZip(e.target.value)}
                  />
                </div>

                <fieldset style={{ border: 'none', padding: 0, margin: '0 0 18px' }}>
                  <legend className="form-label" style={{ marginBottom: 8 }}>
                    Payment Method
                  </legend>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {['Credit Card', 'Corporate Invoice', 'Apple Pay'].map((method) => (
                      <label key={method} className="checkbox-row">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                        />
                        <span>{method}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ width: '100%', padding: '11px 16px' }}
                >
                  {submitting ? (
                    <>
                      <span className="spinner" /> Processing Order...
                    </>
                  ) : (
                    `Place Order · $${total.toFixed(2)}`
                  )}
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {orders.length > 0 && (
        <section className="card" style={{ marginTop: 24 }} aria-label="Recent orders">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Recent Orders</h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td style={{ fontWeight: 600 }}>{ord.id}</td>
                    <td>{ord.date}</td>
                    <td>{ord.itemsCount}</td>
                    <td>{ord.paymentMethod}</td>
                    <td>
                      <span className="badge badge-success">{ord.status}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      ${ord.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
