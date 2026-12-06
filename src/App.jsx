import React, { useEffect, useMemo, useState } from "react";
import { formatPrice, menuColumns, products } from "./data.js";

const CART_KEY = "offonoffclub-demo-cart-v1";
const categories = ["ALL PRODUCTS", "TOPS", "BOTTOM", "BRA & UNDERWEAR", "ACCESSORIES"];

function Icon({ name, size = 19 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "menu") return <svg {...common}><path d="M3 6h18M3 12h18M3 18h18" /></svg>;
  if (name === "close") return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.6 4.6" /></svg>;
  if (name === "bag") return <svg {...common}><path d="M5 8.5h14l1 12H4l1-12Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>;
  if (name === "user") return <svg {...common}><circle cx="12" cy="8" r="3.2" /><path d="M5 20c.7-3.4 3.1-5.2 7-5.2s6.3 1.8 7 5.2" /></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "minus") return <svg {...common}><path d="M5 12h14" /></svg>;
  if (name === "left") return <svg {...common}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;
  if (name === "right") return <svg {...common}><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  if (name === "instagram") return <svg {...common}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17.7" cy="6.7" r=".7" fill="currentColor" stroke="none" /></svg>;
  if (name === "facebook") return <svg {...common}><path d="M14.2 21v-8.1h2.7l.4-3.2h-3.1V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.4H8v3.2h2.8V21" /></svg>;
  return null;
}

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function App() {
  const [cart, setCart] = useState(readCart);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [order, setOrder] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState("ALL PRODUCTS");
  const [activeSubcategory, setActiveSubcategory] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setCartOpen(false);
        setAccountOpen(false);
        setPolicyOpen(false);
        setSelectedProduct(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shipping = subtotal >= 1500000 || subtotal === 0 ? 0 : 30000;
  const total = subtotal + shipping;

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let result = products.filter((product) => {
      const categoryMatch = activeCategory === "ALL PRODUCTS" || product.category.toUpperCase() === activeCategory;
      const subcategoryMatch = !activeSubcategory || product.subcategory === activeSubcategory;
      const searchMatch = !normalizedQuery || [product.name, product.category, product.subcategory, product.color].join(" ").toLowerCase().includes(normalizedQuery);
      return categoryMatch && subcategoryMatch && searchMatch;
    });
    if (sortBy === "price-low") result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") result = [...result].sort((a, b) => b.price - a.price);
    if (sortBy === "name") result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [activeCategory, activeSubcategory, query, sortBy]);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => setToast(""), 2600);
  }

  function chooseCategory(category, subcategory = "") {
    setActiveCategory(category);
    setActiveSubcategory(subcategory);
    setMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectMenuItem(item, columnTitle) {
    if (item === "POLICY") {
      setPolicyOpen(true);
      setMenuOpen(false);
      return;
    }
    if (item === "ALL PRODUCTS") return chooseCategory("ALL PRODUCTS");
    chooseCategory(columnTitle, item);
  }

  function addToCart(product, size) {
    if (product.soldOut) {
      showToast("This piece is currently sold out.");
      return;
    }
    if (!size) {
      showToast("Choose a size to add this piece.");
      return;
    }
    const key = product.id + ":" + size;
    setCart((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) return current.map((line) => line.key === key ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) } : line);
      return [...current, { key, productId: product.id, name: product.name, image: product.image, size, color: product.color, price: product.price, quantity: 1 }];
    });
    showToast("Added to your bag.");
  }

  function changeQuantity(key, step) {
    setCart((current) => current.map((line) => {
      if (line.key !== key) return line;
      const product = products.find((item) => item.id === line.productId);
      return { ...line, quantity: Math.max(1, Math.min(product?.stock || 1, line.quantity + step)) };
    }));
  }

  function removeLine(key) {
    setCart((current) => current.filter((line) => line.key !== key));
  }

  function startCheckout() {
    if (!cart.length) {
      showToast("Your bag is empty.");
      return;
    }
    setCartOpen(false);
    setCheckoutOpen(true);
  }

  function completeOrder(details) {
    setOrder({ ...details, lines: cart, subtotal, shipping, total, reference: "OF-" + Math.random().toString(36).slice(2, 8).toUpperCase() });
    setCart([]);
    setCheckoutOpen(false);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="icon-button header-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen((open) => !open)}>
          <Icon name={menuOpen ? "close" : "menu"} size={22} />
        </button>
        <button className="wordmark" onClick={() => chooseCategory("ALL PRODUCTS")} aria-label="OFFONOFFCLUB home">OFFONOFFCLUB</button>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search products" onClick={() => { setSearchOpen((open) => !open); setMenuOpen(false); }}>
            <Icon name="search" />
          </button>
          <button className="bag-button" aria-label={"Shopping bag, " + count + " items"} onClick={() => { setCartOpen(true); setMenuOpen(false); }}>
            <Icon name="bag" /><span className="bag-count">({count})</span>
          </button>
          <button className="icon-button account-trigger" aria-label="Account" onClick={() => setAccountOpen(true)}>
            <Icon name="user" size={21} />
          </button>
        </div>
      </header>

      {menuOpen && <MegaMenu onChoose={selectMenuItem} onClose={() => setMenuOpen(false)} />}
      {searchOpen && (
        <div className="search-panel">
          <div className="search-inner">
            <Icon name="search" />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pieces, categories, colors..." aria-label="Search products" />
            {query && <button className="text-button" onClick={() => setQuery("")}>CLEAR</button>}
            <button className="icon-button search-close" aria-label="Close search" onClick={() => { setSearchOpen(false); setQuery(""); }}><Icon name="close" /></button>
          </div>
          <p className="search-hint">{query ? visibleProducts.length + " matching pieces" : "Search the collection by name, color, or category."}</p>
        </div>
      )}

      <main className="collection-page">
        <section className="collection-intro">
          <div className="intro-topline"><span>OFFONOFFCLUB / COLLECTION</span><span>HCMC · VIETNAM</span></div>
          <div className="intro-row">
            <div>
              <p className="eyebrow">THE EVERYDAY ROTATION</p>
              <h1>{activeCategory === "ALL PRODUCTS" ? "All products" : titleCase(activeCategory)}</h1>
              {activeSubcategory && <p className="selected-subcategory">{activeSubcategory}</p>}
            </div>
            <p className="intro-copy">Easy pieces for everyday, after hours, and everything in between.</p>
          </div>
        </section>

        <nav className="category-strip" aria-label="Shop categories">
          <div className="category-links">
            {categories.map((category) => <button key={category} className={activeCategory === category && !activeSubcategory ? "category-link active" : "category-link"} onClick={() => chooseCategory(category)}>{category}</button>)}
          </div>
          <div className="collection-tools">
            <span className="product-count">{visibleProducts.length} PIECES</span>
            <label className="sort-control">SORT
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </label>
          </div>
        </nav>

        {activeSubcategory && <div className="active-filter"><span>FILTER: {activeSubcategory}</span><button onClick={() => chooseCategory(activeCategory)}>CLEAR ×</button></div>}

        {visibleProducts.length ? (
          <section className="product-grid" aria-label="Products">
            {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} onSelect={() => setSelectedProduct(product)} />)}
          </section>
        ) : (
          <section className="empty-search">
            <p className="eyebrow">NO MATCHES</p>
            <h2>Nothing in this edit yet.</h2>
            <p>Try another search or return to all products.</p>
            <button className="button button-dark" onClick={() => { setQuery(""); chooseCategory("ALL PRODUCTS"); }}>VIEW ALL PIECES</button>
          </section>
        )}
      </main>

      <Footer onPolicy={() => setPolicyOpen(true)} onMenu={() => { window.scrollTo({ top: 0, behavior: "smooth" }); setMenuOpen(true); }} />
      {selectedProduct && <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={(size) => { addToCart(selectedProduct, size); setSelectedProduct(null); }} />}
      {cartOpen && <CartDrawer cart={cart} subtotal={subtotal} shipping={shipping} total={total} onClose={() => setCartOpen(false)} onChange={changeQuantity} onRemove={removeLine} onCheckout={startCheckout} onShop={() => { setCartOpen(false); chooseCategory("ALL PRODUCTS"); }} />}
      {accountOpen && <AccountDialog onClose={() => setAccountOpen(false)} />}
      {policyOpen && <PolicyDialog onClose={() => setPolicyOpen(false)} />}
      {checkoutOpen && <CheckoutPage cart={cart} subtotal={subtotal} shipping={shipping} total={total} onBack={() => setCheckoutOpen(false)} onComplete={completeOrder} />}
      {order && <OrderSuccess order={order} onClose={() => setOrder(null)} />}
      {toast && <div className="toast" role="status"><Icon name="check" size={17} />{toast}</div>}
    </div>
  );
}

function titleCase(value) {
  return value.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

function MegaMenu({ onChoose, onClose }) {
  return (
    <div className="menu-layer">
      <button className="menu-dismiss" aria-label="Close menu" onClick={onClose}></button>
      <div className="mega-menu">
        <button className="menu-close-mobile" onClick={onClose}><Icon name="close" /> CLOSE</button>
        <div className="menu-columns">
          {menuColumns.map((column) => (
            <div className="menu-column" key={column.title}>
              {column.items.map((item) => <button key={item} className={item === column.title ? "menu-item menu-heading" : "menu-item"} onClick={() => onChoose(item, column.title)}>{item}</button>)}
            </div>
          ))}
        </div>
        <div className="menu-contact">
          <div className="social-links"><a aria-label="Instagram" href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Icon name="instagram" size={19} /></a><a aria-label="Facebook" href="https://www.facebook.com/" target="_blank" rel="noreferrer"><Icon name="facebook" size={20} /></a></div>
          <span>MON–SUN · 10AM–9:30PM</span>
          <a href="tel:+84939477735">093 947 7735</a>
          <a href="mailto:offonoffstreetwear@gmail.com">OFFONOFFSTREETWEAR@GMAIL.COM</a>
        </div>
        <div className="menu-note">DEMO STOREFRONT · PRODUCT DATA AND CHECKOUT ARE MOCKED</div>
      </div>
    </div>
  );
}

function ProductCard({ product, index, onSelect }) {
  return (
    <article className="product-card" style={{ "--card-index": index }}>
      <button className="product-image-button" onClick={onSelect} aria-label={"View " + product.name}>
        <div className="product-image">
          <img src={product.image} alt={product.name} loading={index > 3 ? "lazy" : "eager"} onError={(event) => { event.currentTarget.style.opacity = "0"; }} />
          <span className="image-index">0{String(index + 1).padStart(2, "0")}</span>
          {product.tag && <span className="product-tag">{product.tag}</span>}
          {product.soldOut && <span className="sold-out-overlay">SOLD OUT</span>}
          {!product.soldOut && <span className="quick-view">VIEW PIECE <Icon name="right" size={14} /></span>}
        </div>
      </button>
      <div className="product-info">
        <div className="product-info-copy">
          <button className="product-name" onClick={onSelect}>{product.name}</button>
          <span className="product-category">{product.category.toUpperCase()} · {product.color.toUpperCase()}</span>
        </div>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
      {product.soldOut && <span className="sold-out-caption">SOLD OUT</span>}
    </article>
  );
}

function ProductDetail({ product, onClose, onAdd }) {
  const [size, setSize] = useState("");
  const [sizeGuide, setSizeGuide] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="dialog-backdrop product-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="product-detail" role="dialog" aria-modal="true" aria-label={product.name}>
        <button className="dialog-close" onClick={onClose} aria-label="Close product details"><Icon name="close" size={22} /></button>
        <div className="detail-gallery">
          <div className="detail-image"><img src={product.image} alt={product.name + " front view"} /></div>
          <div className="detail-image detail-image-secondary"><img src={product.secondImage} alt={product.name + " additional view"} /></div>
        </div>
        <div className="detail-information">
          <p className="eyebrow">{product.category.toUpperCase()} / {product.subcategory}</p>
          <h2>{product.name}</h2>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{product.description}</p>
          <div className="detail-rule"></div>
          <div className="option-heading"><span>SIZE</span><button className="text-button underlined" onClick={() => setSizeGuide((open) => !open)}>SIZE GUIDE {sizeGuide ? "−" : "+"}</button></div>
          <div className="size-options">
            {product.sizes.map((item) => {
              const unavailable = product.soldOut || product.unavailableSizes.includes(item);
              return <button key={item} className={"size-option" + (size === item ? " selected" : "") + (unavailable ? " unavailable" : "")} disabled={unavailable} onClick={() => { setSize(item); setError(""); }} aria-pressed={size === item}>{item}{unavailable && <span className="size-sold-label">SOLD OUT</span>}</button>;
            })}
          </div>
          {sizeGuide && <div className="size-guide"><p>GARMENT MEASUREMENTS · CM</p><div><span>SIZE</span><span>CHEST</span><span>LENGTH</span></div><div><span>S</span><span>52</span><span>66</span></div><div><span>M</span><span>55</span><span>69</span></div><div><span>L</span><span>58</span><span>72</span></div><div><span>XL</span><span>61</span><span>75</span></div><small>Measurements are a demo guide. Fit can vary by style.</small></div>}
          {error && <p className="inline-error" role="alert">{error}</p>}
          <button className="button button-dark add-button" disabled={product.soldOut} onClick={() => { if (!size) { setError("Select an available size first."); return; } onAdd(size); }}>{product.soldOut ? "SOLD OUT" : "ADD TO BAG — " + formatPrice(product.price)}</button>
          <p className="detail-demo-note">Demo inventory · no live stock check or fulfillment connection.</p>
          <div className="detail-rule"></div>
          <details className="detail-accordion"><summary>PRODUCT DETAILS</summary><p>{product.description} Designed for repeat wear, easy layering, and a relaxed everyday fit.</p></details>
          <details className="detail-accordion"><summary>DELIVERY & RETURNS</summary><p>Delivery and returns are shown as a demo flow. Check the original store for current terms.</p></details>
        </div>
      </section>
    </div>
  );
}

function CartDrawer({ cart, subtotal, shipping, total, onClose, onChange, onRemove, onCheckout, onShop }) {
  return (
    <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="drawer-header"><div><p className="eyebrow">YOUR SELECTION</p><h2>Shopping bag <span>({cart.reduce((sum, line) => sum + line.quantity, 0)})</span></h2></div><button className="icon-button dark-icon" onClick={onClose} aria-label="Close bag"><Icon name="close" /></button></div>
        {cart.length === 0 ? (
          <div className="empty-cart"><div className="empty-bag-icon"><Icon name="bag" size={27} /></div><p className="eyebrow">NOTHING HERE YET</p><h3>Your bag is taking a breather.</h3><p>Find a piece to make the everyday yours.</p><button className="button button-dark" onClick={onShop}>EXPLORE THE COLLECTION</button></div>
        ) : (
          <>
            <div className="cart-lines">
              {cart.map((line) => <CartLine key={line.key} line={line} onChange={onChange} onRemove={onRemove} />)}
            </div>
            <div className="cart-summary">
              <p className="shipping-note">{subtotal >= 1500000 ? "Demo free-shipping threshold reached." : "Demo shipping is free over 1,500,000₫."}</p>
              <div className="summary-row"><span>SUBTOTAL</span><strong>{formatPrice(subtotal)}</strong></div>
              <div className="summary-row"><span>DELIVERY <em>(DEMO)</em></span><strong>{shipping === 0 ? "—" : formatPrice(shipping)}</strong></div>
              <div className="summary-row summary-total"><span>TOTAL</span><strong>{formatPrice(total)}</strong></div>
              <button className="button button-dark checkout-button" onClick={onCheckout}>CONTINUE TO CHECKOUT <Icon name="right" size={16} /></button>
              <p className="demo-disclaimer">Demo storefront · payment and delivery are not connected.</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function CartLine({ line, onChange, onRemove }) {
  return (
    <article className="cart-line">
      <div className="cart-line-image"><img src={line.image} alt={line.name} /></div>
      <div className="cart-line-info">
        <p className="cart-line-name">{line.name}</p>
        <p className="cart-line-variant">COLOR: {line.color.toUpperCase()} · SIZE: {line.size}</p>
        <strong>{formatPrice(line.price)}</strong>
        <div className="cart-line-controls">
          <div className="quantity-control"><button onClick={() => onChange(line.key, -1)} aria-label={"Decrease quantity of " + line.name}><Icon name="minus" size={13} /></button><span>{line.quantity}</span><button onClick={() => onChange(line.key, 1)} aria-label={"Increase quantity of " + line.name}><Icon name="plus" size={13} /></button></div>
          <button className="text-button remove-button" onClick={() => onRemove(line.key)}>REMOVE</button>
        </div>
      </div>
    </article>
  );
}

function CheckoutPage({ cart, subtotal, shipping, total, onBack, onComplete }) {
  const [payment, setPayment] = useState("COD");
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", city: "" });
  const [errors, setErrors] = useState({});
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }
  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Enter the recipient's name.";
    const phone = form.phone.replace(/\D/g, "");
    if (!/^0\d{9}$/.test(phone)) nextErrors.phone = "Enter a 10-digit Vietnamese phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (form.address.trim().length < 6) nextErrors.address = "Enter a more complete street address.";
    if (!form.city) nextErrors.city = "Choose a province or city.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onComplete({ customer: { ...form, phone }, payment });
  }
  return (
    <div className="checkout-screen">
      <header className="checkout-header"><button className="back-link" onClick={onBack}><Icon name="left" size={17} /> BACK TO BAG</button><div className="wordmark checkout-wordmark">OFFONOFFCLUB</div><span className="checkout-step">CHECKOUT / 01</span></header>
      <div className="checkout-content">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <p className="eyebrow">DEMO CHECKOUT</p><h1>Delivery details</h1><p className="checkout-intro">Your order will be saved as a local demo confirmation. Nothing will be sent to a store, bank, or delivery service.</p>
          <div className="form-section">
            <div className="form-section-heading"><span>01</span><h2>CONTACT</h2></div>
            <FormField label="Full name" name="name" value={form.name} error={errors.name} onChange={update} autoComplete="name" placeholder="Name on the order" />
            <div className="form-row">
              <FormField label="Phone number" name="phone" value={form.phone} error={errors.phone} onChange={update} autoComplete="tel" placeholder="09x xxx xxxx" inputMode="tel" />
              <FormField label="Email address" name="email" value={form.email} error={errors.email} onChange={update} autoComplete="email" placeholder="you@example.com" inputMode="email" />
            </div>
          </div>
          <div className="form-section">
            <div className="form-section-heading"><span>02</span><h2>SHIPPING ADDRESS</h2></div>
            <FormField label="Street address" name="address" value={form.address} error={errors.address} onChange={update} autoComplete="street-address" placeholder="House number, street, ward" />
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="city">Province / city</label>
                <select id="city" value={form.city} onChange={(event) => update("city", event.target.value)} aria-invalid={Boolean(errors.city)}>
                  <option value="">Select a province or city</option><option>Ho Chi Minh City</option><option>Ha Noi</option><option>Da Nang</option><option>Can Tho</option><option>Other province</option>
                </select>
                {errors.city && <span className="field-error">{errors.city}</span>}
              </div>
              <FormField label="Postal code (optional)" name="postal" value={form.postal || ""} error="" onChange={update} placeholder="700000" />
            </div>
          </div>
          <div className="form-section">
            <div className="form-section-heading"><span>03</span><h2>PAYMENT METHOD</h2></div>
            <div className="payment-options">
              <label className={payment === "COD" ? "payment-option chosen" : "payment-option"}><input type="radio" name="payment" value="COD" checked={payment === "COD"} onChange={() => setPayment("COD")} /><span><strong>Cash on delivery</strong><small>Pay the courier when your parcel arrives.</small></span><span className="payment-check">{payment === "COD" && <Icon name="check" size={15} />}</span></label>
              <label className={payment === "Bank transfer" ? "payment-option chosen" : "payment-option"}><input type="radio" name="payment" value="Bank transfer" checked={payment === "Bank transfer"} onChange={() => setPayment("Bank transfer")} /><span><strong>Bank transfer</strong><small>Transfer instructions are not connected in this demo.</small></span><span className="payment-check">{payment === "Bank transfer" && <Icon name="check" size={15} />}</span></label>
            </div>
          </div>
          <button className="button button-dark place-order-button" type="submit">PLACE DEMO ORDER <Icon name="right" size={16} /></button>
          <p className="checkout-terms">By continuing, you acknowledge this is a frontend demo. No charge or real order will be created.</p>
        </form>
        <aside className="checkout-order">
          <div className="order-summary-heading"><h2>YOUR ORDER</h2><span>{cart.reduce((sum, line) => sum + line.quantity, 0)} PIECES</span></div>
          <div className="checkout-line-list">{cart.map((line) => <div className="checkout-line" key={line.key}><div className="checkout-thumb"><img src={line.image} alt="" /><span>{line.quantity}</span></div><div><strong>{line.name}</strong><small>SIZE {line.size} · {line.color.toUpperCase()}</small></div><span>{formatPrice(line.price * line.quantity)}</span></div>)}</div>
          <div className="checkout-totals"><div className="summary-row"><span>SUBTOTAL</span><strong>{formatPrice(subtotal)}</strong></div><div className="summary-row"><span>DELIVERY <em>(DEMO)</em></span><strong>{shipping ? formatPrice(shipping) : "FREE"}</strong></div><div className="summary-row summary-total"><span>TOTAL</span><strong>{formatPrice(total)}</strong></div><p>Demo delivery: 30,000₫, waived at 1,500,000₫. No carrier is connected.</p></div>
        </aside>
      </div>
    </div>
  );
}

function FormField({ label, name, value, error, onChange, ...props }) {
  const id = "field-" + name;
  return <div className="form-field"><label htmlFor={id}>{label}</label><input id={id} name={name} value={value} onChange={(event) => onChange(name, event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined} {...props} />{error && <span className="field-error" id={id + "-error"}>{error}</span>}</div>;
}

function OrderSuccess({ order, onClose }) {
  return (
    <div className="dialog-backdrop success-backdrop">
      <section className="success-card" role="dialog" aria-modal="true" aria-label="Order placed">
        <div className="success-mark"><Icon name="check" size={28} /></div>
        <p className="eyebrow">DEMO ORDER CONFIRMED</p>
        <h2>Thanks, {order.customer.name.split(" ")[0]}.</h2>
        <p className="success-copy">Your local demo order <strong>{order.reference}</strong> is ready. It was not sent to OFFONOFFCLUB, a bank, or a delivery company.</p>
        <div className="success-order-summary"><span>{order.lines.reduce((sum, line) => sum + line.quantity, 0)} PIECES · {order.payment.toUpperCase()}</span><strong>{formatPrice(order.total)}</strong></div>
        <button className="button button-dark" onClick={onClose}>RETURN TO THE COLLECTION</button>
      </section>
    </div>
  );
}

function AccountDialog({ onClose }) {
  return (
    <div className="dialog-backdrop compact-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="compact-dialog" role="dialog" aria-modal="true" aria-label="Account">
        <button className="dialog-close" onClick={onClose} aria-label="Close account panel"><Icon name="close" /></button>
        <span className="compact-icon"><Icon name="user" size={25} /></span><p className="eyebrow">YOUR ACCOUNT</p><h2>Good to see you.</h2>
        <p>Account sign-in, order history, and member rewards are not connected in this frontend demo.</p>
        <button className="button button-dark" onClick={onClose}>CONTINUE AS A GUEST</button>
      </section>
    </div>
  );
}

function PolicyDialog({ onClose }) {
  return (
    <div className="dialog-backdrop compact-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="policy-dialog" role="dialog" aria-modal="true" aria-label="Store policies">
        <button className="dialog-close" onClick={onClose} aria-label="Close policies"><Icon name="close" /></button>
        <p className="eyebrow">THE DETAILS</p><h2>Store policies</h2>
        <div className="policy-block"><span>01 / PAYMENT</span><p>Cash on delivery and bank transfer are offered as demo choices. No payment is processed.</p></div>
        <div className="policy-block"><span>02 / DELIVERY</span><p>A flat 30,000₫ demo delivery fee applies below 1,500,000₫. The fee is waived above that amount. No carrier is connected.</p></div>
        <div className="policy-block"><span>03 / RETURNS</span><p>Returns are not submitted or tracked here. Refer to the original store for current return and refund terms.</p></div>
        <p className="policy-footnote">This demo is independent and does not represent the live store's current policies.</p>
        <button className="button button-dark" onClick={onClose}>GOT IT</button>
      </section>
    </div>
  );
}

function Footer({ onPolicy, onMenu }) {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand"><button className="wordmark footer-wordmark" onClick={onMenu}>OFFONOFFCLUB</button><p>Easy pieces. Everyday attitude.</p><span>AN INDEPENDENT FRONTEND DEMO</span></div>
        <div className="footer-group"><h3>EXPLORE</h3><button onClick={onMenu}>ALL PRODUCTS</button><button onClick={onMenu}>CATEGORIES</button></div>
        <div className="footer-group"><h3>HELP</h3><button onClick={onPolicy}>PAYMENT & DELIVERY</button><button onClick={onPolicy}>RETURNS</button></div>
        <div className="footer-group"><h3>CONTACT</h3><a href="mailto:offonoffstreetwear@gmail.com">OFFONOFFSTREETWEAR@GMAIL.COM</a><a href="tel:+84939477735">093 947 7735</a><span>MON–SUN · 10AM–9:30PM</span></div>
      </div>
      <div className="footer-bottom"><span>© 2026 OFFONOFFCLUB-INSPIRED DEMO</span><span>PRODUCTS, STOCK, SHIPPING, AND CHECKOUT ARE MOCKED</span><button onClick={onPolicy}>POLICY NOTES</button></div>
    </footer>
  );
}

export default App;
