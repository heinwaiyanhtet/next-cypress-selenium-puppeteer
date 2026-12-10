"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ProductArt from "@/components/product-art";
import {
  addItem,
  cartTotals,
  categories,
  filterProducts,
  money,
  productById,
  updateQuantity,
  type CartItem,
  type Category,
} from "@/lib/shop";

type Order = {
  id: string;
  name: string;
  address: string;
  items: CartItem[];
  total: number;
};

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 8h14l1 13H4L5 8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8 9V6a4 4 0 0 1 8 0v3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const totals = cartTotals(cart);
  const visibleProducts = filterProducts(query, category);

  useEffect(() => {
    if (cart.length === 0) {
      setCheckoutOpen(false);
      setCheckoutError("");
      setPendingCheckout(false);
    }
  }, [cart.length]);

  useEffect(() => {
    if (loginOpen && !dialog.current?.open) dialog.current?.showModal();
    if (!loginOpen && dialog.current?.open) dialog.current?.close();
  }, [loginOpen]);

  useEffect(() => {
    if (order) confirmation.current?.focus();
  }, [order]);

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (
      String(data.get("email")).trim().toLowerCase() !==
        "demo@browserlab.dev" ||
      data.get("password") !== "test1234"
    ) {
      setLoginError("Incorrect email or password. Try the demo account below.");
      return;
    }
    setSignedIn(true);
    setLoginOpen(false);
    setLoginError("");
    if (pendingCheckout) setCheckoutOpen(true);
    setPendingCheckout(false);
    setAnnouncement("Signed in as Alex Morgan.");
  }

  function checkout() {
    if (!cart.length) return;
    if (!signedIn) {
      setPendingCheckout(true);
      setLoginError("");
      setLoginOpen(true);
      return;
    }
    setCheckoutOpen(true);
  }

  function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signedIn || !cart.length) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const address = String(data.get("address") || "").trim();
    if (name.length < 2 || address.length < 8) {
      setCheckoutError("Enter your name and a complete delivery address.");
      return;
    }
    setOrder({
      id: `LAB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      name,
      address,
      items: cart.map((item) => ({ ...item })),
      total: totals.subtotal,
    });
    setCart([]);
    setCheckoutOpen(false);
    setCheckoutError("");
  }

  function continueShopping() {
    setOrder(null);
    setQuery("");
    setCategory("All");
    setAnnouncement("Ready for another round. Your cart is empty.");
  }

  return (
    <>
      <div className="practice-banner">
        A real shopping flow. A pretend checkout.{" "}
        <span>Welcome to your practice shop.</span>
      </div>
      <header className="site-header page-width">
        <a className="wordmark" href="/" aria-label="Fieldwork home">
          <span className="brand-symbol">f</span>fieldwork
          <span className="wordmark-period">.</span>
        </a>
        <nav aria-label="Main navigation">
          <a className="nav-shop" href={order ? "/" : "#catalog"}>
            The collection
          </a>
          {signedIn ? (
            <div className="account">
              <span data-testid="signed-in-user">Hi, Alex</span>
              <button
                className="text-button"
                onClick={() => {
                  setSignedIn(false);
                  setCheckoutOpen(false);
                }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              className="sign-in-button"
              data-testid="sign-in-button"
              onClick={() => {
                setLoginError("");
                setLoginOpen(true);
              }}
            >
              Sign in
            </button>
          )}
          <a
            className="header-cart"
            href={order ? "#confirmation" : "#cart"}
            aria-label={`Your cart, ${totals.count} items`}
          >
            <BagIcon />
            <span>{totals.count}</span>
          </a>
        </nav>
      </header>

      <main className="page-width">
        {order ? (
          <section
            id="confirmation"
            data-testid="order-confirmation"
            className="confirmation-card"
          >
            <div className="success-mark" aria-hidden="true">
              ✓
            </div>
            <p className="eyebrow">A LITTLE PRACTICE, WELL DONE</p>
            <h1 ref={confirmation} tabIndex={-1}>
              Order confirmed.
            </h1>
            <p className="confirmation-intro">
              Thanks, {order.name.split(" ")[0]}. Your everyday just got a
              little better.
            </p>
            <div className="simulation-note">
              This was a simulated checkout. Nothing was charged or shipped.
            </div>
            <div className="order-details">
              <div className="order-meta">
                <span>Order number</span>
                <strong>{order.id}</strong>
              </div>
              {order.items.map((item) => {
                const product = productById(item.productId)!;
                return (
                  <div
                    key={item.productId}
                    className="order-product"
                    data-testid={`order-item-${product.id}`}
                  >
                    <div className={`order-art art-${product.color}`}>
                      <ProductArt kind={product.art} />
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <span>Quantity {item.quantity}</span>
                    </div>
                    <strong>{money(product.price * item.quantity)}</strong>
                  </div>
                );
              })}
              <div className="order-meta order-total">
                <span>Total · USD</span>
                <strong data-testid="order-total">{money(order.total)}</strong>
              </div>
              <div className="delivery-details">
                <strong>Demo delivery address</strong>
                <p>
                  {order.name}
                  <br />
                  {order.address}
                </p>
              </div>
            </div>
            <button
              className="primary-button"
              data-testid="continue-shopping"
              onClick={continueShopping}
            >
              Continue shopping
            </button>
          </section>
        ) : (
          <>
            <section className="hero" aria-labelledby="shop-title">
              <div className="hero-copy">
                <p className="eyebrow">
                  <span className="small-line" /> THOUGHTFULLY CHOSEN. EVERYDAY
                  READY.
                </p>
                <h1 id="shop-title">
                  Small upgrades.
                  <br />
                  <span>Better everyday.</span>
                </h1>
                <p>
                  Good sound. A calmer desk. The little things that make your
                  day feel a little more yours.
                </p>
                <a className="primary-button" href="#catalog">
                  Explore the collection
                </a>
                <div className="hero-note">
                  <span aria-hidden="true">✳</span> Six essentials. Nothing
                  extra.
                </div>
              </div>
              <div className="hero-visual art-lilac">
                <span className="hero-label">THE FOCUS EDIT</span>
                <ProductArt kind="headphones" />
                <div className="hero-product">
                  <div>
                    <span>Less noise. More you.</span>
                    <strong>Studio headphones</strong>
                  </div>
                  <span className="hero-price">$129</span>
                </div>
              </div>
            </section>

            <div className="benefits" aria-label="Shopping benefits">
              <span>
                <span aria-hidden="true">◇</span> A considered collection
              </span>
              <span>
                <span aria-hidden="true">◌</span> Free delivery on every order
              </span>
              <span>
                <span aria-hidden="true">✓</span> Demo shop · No real payments
              </span>
            </div>

            <div className="shop-layout">
              <section id="catalog" aria-labelledby="collection-title">
                <div className="collection-heading">
                  <div>
                    <p className="eyebrow">LESS, BUT BETTER</p>
                    <h2 id="collection-title">
                      The everyday collection<span>.</span>
                    </h2>
                  </div>
                  <span className="product-count">
                    {visibleProducts.length} essentials
                  </span>
                </div>
                <label className="search-box">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle
                      cx="10.5"
                      cy="10.5"
                      r="6.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="m16 16 4 4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="sr-only">Search products</span>
                  <input
                    data-testid="product-search"
                    type="search"
                    placeholder="Find your next everyday favorite"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
                <div
                  className="category-tabs"
                  role="group"
                  aria-label="Product categories"
                >
                  {categories.map((item) => (
                    <button
                      key={item}
                      aria-pressed={category === item}
                      className={category === item ? "active" : ""}
                      onClick={() => setCategory(item)}
                    >
                      {item === "All" ? "All essentials" : item}
                    </button>
                  ))}
                </div>
                {visibleProducts.length ? (
                  <div className="product-grid">
                    {visibleProducts.map((product) => {
                      const quantity =
                        cart.find((item) => item.productId === product.id)
                          ?.quantity || 0;
                      return (
                        <article
                          className="product-card"
                          key={product.id}
                          data-testid={`product-card-${product.id}`}
                        >
                          <div className={`product-art art-${product.color}`}>
                            {product.badge && (
                              <span className="product-badge">
                                {product.badge}
                              </span>
                            )}
                            <ProductArt kind={product.art} />
                          </div>
                          <div className="product-info">
                            <span className="product-category">
                              {product.category}
                            </span>
                            <div className="product-title">
                              <h3>{product.name}</h3>
                              <strong>{money(product.price)}</strong>
                            </div>
                            <p>{product.description}</p>
                            <button
                              className="add-button"
                              data-testid={`add-${product.id}`}
                              disabled={quantity >= 10}
                              onClick={() => {
                                setCart((current) =>
                                  addItem(current, product.id),
                                );
                                setAnnouncement(
                                  `${product.name} added to your cart.`,
                                );
                              }}
                            >
                              <span>
                                {quantity >= 10
                                  ? "Limit reached"
                                  : "Add to cart"}
                              </span>
                              <span aria-hidden="true">+</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="empty-search"
                    data-testid="empty-search"
                    role="status"
                  >
                    <h3>No essentials found.</h3>
                    <p>Try another search or browse the whole collection.</p>
                    <button
                      className="text-button"
                      onClick={() => {
                        setQuery("");
                        setCategory("All");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </section>

              <aside
                className="cart-panel"
                id="cart"
                aria-labelledby="cart-heading"
              >
                <div className="cart-title">
                  <h2 id="cart-heading">Your bag</h2>
                  <span data-testid="cart-count">{totals.count}</span>
                </div>
                {cart.length ? (
                  <div className="cart-items">
                    {cart.map((item) => {
                      const product = productById(item.productId)!;
                      return (
                        <div className="cart-item" key={product.id}>
                          <div className={`cart-art art-${product.color}`}>
                            <ProductArt kind={product.art} />
                          </div>
                          <div className="cart-item-details">
                            <h3>{product.name}</h3>
                            <strong>{money(product.price)}</strong>
                            <div className="quantity-controls">
                              <button
                                aria-label={`Decrease quantity of ${product.name}`}
                                disabled={item.quantity === 1}
                                onClick={() =>
                                  setCart((current) =>
                                    updateQuantity(
                                      current,
                                      product.id,
                                      item.quantity - 1,
                                    ),
                                  )
                                }
                              >
                                −
                              </button>
                              <span aria-label={`Quantity ${item.quantity}`}>
                                {item.quantity}
                              </span>
                              <button
                                data-testid={`increase-${product.id}`}
                                aria-label={`Increase quantity of ${product.name}`}
                                disabled={item.quantity >= 10}
                                onClick={() =>
                                  setCart((current) =>
                                    updateQuantity(
                                      current,
                                      product.id,
                                      item.quantity + 1,
                                    ),
                                  )
                                }
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <button
                            className="remove-button"
                            aria-label={`Remove ${product.name}`}
                            data-testid={`remove-${product.id}`}
                            onClick={() =>
                              setCart((current) =>
                                updateQuantity(current, product.id, 0),
                              )
                            }
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-cart">
                    <div className="empty-bag-icon">
                      <BagIcon />
                    </div>
                    <h3>A little room for good things.</h3>
                    <p>
                      Your bag is empty. Find an everyday favorite to get
                      started.
                    </p>
                  </div>
                )}
                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong data-testid="cart-subtotal">
                      {money(totals.subtotal)}
                    </strong>
                  </div>
                  <div>
                    <span>Delivery</span>
                    <span className="free-shipping">On us</span>
                  </div>
                  <div className="summary-total">
                    <strong>
                      Total <span>USD</span>
                    </strong>
                    <strong>{money(totals.subtotal)}</strong>
                  </div>
                </div>
                {checkoutOpen && cart.length > 0 ? (
                  <form className="checkout-form" onSubmit={placeOrder}>
                    <h3>A few final details</h3>
                    <label>
                      Full name
                      <input
                        name="name"
                        data-testid="shipping-name"
                        autoComplete="name"
                        required
                        minLength={2}
                        placeholder="Alex Morgan"
                      />
                    </label>
                    <label>
                      Delivery address
                      <textarea
                        name="address"
                        data-testid="shipping-address"
                        autoComplete="street-address"
                        required
                        minLength={8}
                        placeholder="42 Demo Street, Test City"
                        rows={3}
                      />
                    </label>
                    {checkoutError && (
                      <p className="form-error" role="alert">
                        {checkoutError}
                      </p>
                    )}
                    <button
                      className="primary-button"
                      data-testid="place-order-button"
                      type="submit"
                    >
                      Place demo order
                    </button>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => setCheckoutOpen(false)}
                    >
                      Back to your bag
                    </button>
                  </form>
                ) : (
                  <button
                    className="primary-button checkout-button"
                    data-testid="checkout-button"
                    disabled={!cart.length}
                    onClick={checkout}
                  >
                    Checkout
                  </button>
                )}
                <p className="cart-footnote">
                  Just practicing. No payment details needed.
                </p>
                <div className="demo-account">
                  <span className="demo-account-label">
                    YOUR PRACTICE ACCOUNT
                  </span>
                  <strong>demo@browserlab.dev</strong>
                  <span>
                    Password: <code>test1234</code>
                  </span>
                  <p>Sign in to try the complete checkout flow.</p>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>
      <footer className="site-footer page-width">
        <div className="footer-brand">
          fieldwork<span>.</span>{" "}
          <span className="footer-tagline">
            A small shop for a little practice.
          </span>
        </div>
        <p>
          Browser Automation Lab <span>·</span> Refresh to start a fresh
          session.
        </p>
      </footer>
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      <dialog
        ref={dialog}
        className="login-dialog"
        aria-labelledby="login-title"
        onCancel={() => {
          setLoginOpen(false);
          setPendingCheckout(false);
        }}
        onClose={() => setLoginOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setLoginOpen(false);
            setPendingCheckout(false);
          }
        }}
      >
        <form onSubmit={signIn}>
          <button
            className="dialog-close"
            type="button"
            aria-label="Close sign in"
            onClick={() => {
              setLoginOpen(false);
              setPendingCheckout(false);
            }}
          >
            ×
          </button>
          <span className="brand-symbol">f</span>
          <p className="eyebrow">MAKE YOURSELF AT HOME</p>
          <h2 id="login-title">Good to see you.</h2>
          <p className="dialog-description">
            Sign in to take your favorites to checkout.
          </p>
          <label>
            Email address
            <input
              name="email"
              data-testid="login-email"
              type="email"
              autoComplete="username"
              required
              placeholder="you@example.com"
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              name="password"
              data-testid="login-password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Your password"
            />
          </label>
          {loginError && (
            <p className="form-error" data-testid="login-error" role="alert">
              {loginError}
            </p>
          )}
          <button
            className="primary-button"
            data-testid="login-submit"
            type="submit"
          >
            Sign in
          </button>
          <div className="login-hint">
            <strong>Here to try things out?</strong>
            <p>
              Email: <code>demo@browserlab.dev</code>
              <br />
              Password: <code>test1234</code>
            </p>
          </div>
        </form>
      </dialog>
    </>
  );
}
