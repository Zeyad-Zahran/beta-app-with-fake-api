import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowUpDown, Check, ChevronDown, ChevronLeft, ChevronRight,
  Heart, Search, ShoppingBag, ShoppingCart, Sparkles, X,
} from 'lucide-react';
import ProductCard from './components/ProductCard';
import CartItem from './components/CartItem';
import Navbar from './components/Navbar';
import type { CartProduct, Product } from './types';

const PAGE_SIZE = 12;
const CART_KEY = 'beta-app-cart';
const FAVORITES_KEY = 'beta-app-favorites';

const discountedPrice = (product: Product) =>
  product.price * (1 - (product.discountPercentage || 0) / 100);

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);

function readStorage<T,>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [cart, setCart] = useState<CartProduct[]>(() => readStorage(CART_KEY, []));
  const [favorites, setFavorites] = useState<number[]>(() => readStorage(FAVORITES_KEY, []));
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('featured');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Continue with in-memory state when browser storage is unavailable.
    }
  }, [cart, favorites]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://dummyjson.com/products/category-list', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('تعذر تحميل التصنيفات');
        return response.json();
      })
      .then((data: string[]) => setCategories(data))
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name !== 'AbortError') setCategories([]);
      });
    return () => controller.abort();
  }, []);

  const loadProducts = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError('');
    const trimmedQuery = query.trim();
    let endpoint = 'https://dummyjson.com/products';
    if (trimmedQuery) {
      endpoint = `https://dummyjson.com/products/search?q=${encodeURIComponent(trimmedQuery)}`;
    } else if (activeCategory !== 'all') {
      endpoint = `https://dummyjson.com/products/category/${encodeURIComponent(activeCategory)}`;
    }

    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      skip: String(page * PAGE_SIZE),
    });
    if (sortOrder !== 'featured') {
      params.set('sortBy', 'price');
      params.set('order', sortOrder);
    }

    try {
      const response = await fetch(`${endpoint}?${params.toString()}`, { signal });
      if (!response.ok) throw new Error('حدثت مشكلة أثناء الاتصال بالمتجر');
      const data = await response.json();
      setProducts(data.products ?? []);
      setTotal(data.total ?? 0);
    } catch (fetchError) {
      if (fetchError instanceof Error && fetchError.name !== 'AbortError') {
        setError(fetchError.message || 'تعذر تحميل المنتجات، حاول مرة أخرى.');
        setProducts([]);
        setTotal(0);
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [activeCategory, page, query, sortOrder]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => loadProducts(controller.signal), query ? 300 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProducts, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('.search-box input')?.focus();
      }
      if (event.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + discountedPrice(item) * item.quantity, 0),
    [cart],
  );
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const visibleProducts = favoritesOnly
    ? products.filter((product) => favorites.includes(product.id))
    : products;

  const addToCart = (product: Product) => {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) => item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item)
        : [...current, { ...product, quantity: 1 }];
    });
    setNotice(`تمت إضافة ${product.title} إلى السلة`);
    window.setTimeout(() => setNotice(''), 2200);
  };

  const updateQuantity = (id: number, quantity: number) => {
    setCart((current) => quantity <= 0
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, quantity } : item));
  };

  const toggleFavorite = (product: Product) => {
    setFavorites((current) => current.includes(product.id)
      ? current.filter((id) => id !== product.id)
      : [...current, product.id]);
  };

  const chooseCategory = (category: string) => {
    setActiveCategory(category);
    setFavoritesOnly(false);
    setPage(0);
  };

  const setSearch = (value: string) => {
    setQuery(value);
    setPage(0);
    setFavoritesOnly(false);
  };

  const goToPage = (nextPage: number) => {
    setPage(Math.max(0, Math.min(pageCount - 1, nextPage)));
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showFavorites = () => {
    setFavoritesOnly((value) => !value);
    setActiveCategory('all');
    setQuery('');
    setPage(0);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const retry = () => loadProducts(new AbortController().signal);

  return (
    <div className="store-shell" dir="rtl">
      <div className="ambient ambient--blue" aria-hidden="true" />
      <div className="ambient ambient--orange" aria-hidden="true" />
      <Navbar
        cartItemCount={cartCount}
        favoriteCount={favorites.length}
        favoritesActive={favoritesOnly}
        onToggleCart={() => setCartOpen(true)}
        onToggleFavorites={showFavorites}
      />

      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <motion.div
              className="eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Sparkles size={15} />
              <span>اختيارات مميزة، كل يوم</span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.55 }}
            >
              اختار اللي <span>يشبهك.</span><br />والباقي علينا.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.5 }}
            >
              اكتشف منتجات مختارة بعناية، بأسعار تحبها وتجربة تسوق بسيطة وممتعة.
            </motion.p>
            <motion.a
              className="hero-cta"
              href="#products"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.24 }}
            >
              ابدأ التسوق <ArrowLeft size={17} />
            </motion.a>
            <div className="hero-proof">
              <span className="proof-avatars"><i>م</i><i>ل</i><i>س</i></span>
              <span><b>+١٠ آلاف</b> عميل سعيد</span>
              <span className="proof-divider" />
              <span className="proof-stars">★★★★★</span>
              <span>تجربة تستاهل</span>
            </div>
          </div>

          <motion.div
            className="hero-art"
            initial={{ opacity: 0, scale: 0.92, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            aria-hidden="true"
          >
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-glass-card">
              <span className="hero-card-label">اختيار الأسبوع</span>
              <div className="hero-product-icon"><ShoppingBag size={48} strokeWidth={1.35} /></div>
              <div className="hero-card-bottom">
                <span>اكتشف الجديد</span>
                <span className="hero-arrow"><ArrowLeft size={18} /></span>
              </div>
            </div>
            <div className="floating-tag tag-sale"><span>خصومات</span><b>حتى ٤٠٪</b></div>
            <div className="floating-tag tag-fast"><span className="fast-dot" /> تجربة تسوق سهلة</div>
            <span className="hero-sparkle sparkle-a">✦</span>
            <span className="hero-sparkle sparkle-b">✦</span>
          </motion.div>
        </section>

        <section className="catalog wrap" id="products">
          <div className="catalog-heading">
            <div>
              <span className="section-kicker">
                {favoritesOnly ? 'اختياراتك المحفوظة' : 'تسوق براحتك'}
              </span>
              <h2>
                {favoritesOnly
                  ? <>منتجات <span>المفضلة</span></>
                  : <>منتجات <span>تستاهل</span></>}
              </h2>
              <p>لقينا لك حاجات حلوة — اختار اللي يناسبك.</p>
            </div>
            <div className="catalog-count">
              <span className="count-dot" />
              {loading
                ? 'بنحدّث المنتجات…'
                : `${(favoritesOnly ? visibleProducts.length : total).toLocaleString('ar-EG')} منتج`}
            </div>
          </div>

          <div className="filters-panel">
            <label className="search-box">
              <Search size={19} />
              <input
                type="search"
                value={query}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="بتدور على إيه؟"
                aria-label="ابحث عن منتج"
              />
              {query && (
                <button className="clear-search" onClick={() => setSearch('')} aria-label="مسح البحث">
                  <X size={16} />
                </button>
              )}
              <kbd>⌘ K</kbd>
            </label>
            <label className="sort-select">
              <ArrowUpDown size={16} />
              <select
                value={sortOrder}
                onChange={(event) => { setSortOrder(event.target.value); setPage(0); }}
                aria-label="ترتيب المنتجات"
              >
                <option value="featured">الترتيب: المميزة</option>
                <option value="asc">السعر: من الأقل</option>
                <option value="desc">السعر: من الأعلى</option>
              </select>
              <ChevronDown size={15} />
            </label>
          </div>

          {!favoritesOnly && (
            <div className="category-row" aria-label="التصنيفات">
              <button
                className={`category-chip ${activeCategory === 'all' ? 'active' : ''}`}
                onClick={() => chooseCategory('all')}
              >
                الكل
              </button>
              {categories.slice(0, 10).map((category) => (
                <button
                  key={category}
                  className={`category-chip ${activeCategory === category ? 'active' : ''}`}
                  onClick={() => chooseCategory(category)}
                >
                  {category.replaceAll('-', ' ')}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="status-card error-card">
              <span className="status-icon">!</span>
              <div><b>ما قدرناش نحمّل المنتجات</b><p>{error}</p></div>
              <button onClick={retry}>إعادة المحاولة</button>
            </div>
          )}

          {loading && !favoritesOnly && (
            <div className="product-grid">
              {Array.from({ length: 8 }).map((_, index) => (
                <div className="product-skeleton" key={index}>
                  <div className="skeleton-image" />
                  <div className="skeleton-line long" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line short" />
                </div>
              ))}
            </div>
          )}

          {!loading && !error && visibleProducts.length === 0 && (
            <div className="status-card empty-card">
              <div className="empty-illustration"><Search size={28} /></div>
              <b>{favoritesOnly ? 'لسه مفيش منتجات في المفضلة' : 'مفيش منتجات بالاسم ده'}</b>
              <p>
                {favoritesOnly
                  ? 'اضغط على القلب في أي منتج عشان تحفظه هنا.'
                  : 'جرّب كلمة تانية أو اختار تصنيف مختلف.'}
              </p>
              <button onClick={() => { setFavoritesOnly(false); setSearch(''); chooseCategory('all'); }}>
                عرض كل المنتجات
              </button>
            </div>
          )}

          {!loading && !error && visibleProducts.length > 0 && (
            <motion.div layout className="product-grid">
              <AnimatePresence mode="popLayout">
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                    index={index}
                    favorite={favorites.includes(product.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {!favoritesOnly && !loading && total > PAGE_SIZE && (
            <div className="pagination">
              <button onClick={() => goToPage(page - 1)} disabled={page === 0} aria-label="الصفحة السابقة">
                <ChevronRight size={18} />
              </button>
              <span>صفحة <b>{page + 1}</b> من {pageCount}</span>
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= pageCount - 1}
                aria-label="الصفحة التالية"
              >
                <ChevronLeft size={18} />
              </button>
            </div>
          )}
        </section>

        <footer className="footer wrap">
          <a href="#" className="footer-brand">
            <span className="brand-mark small"><ShoppingBag size={16} /></span> Beta App
          </a>
          <span>تسوق أذكى، كل يوم.</span>
          <span>© 2024 Beta App Store</span>
        </footer>
      </main>

      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.button
              className="drawer-backdrop"
              aria-label="إغلاق السلة"
              onClick={() => setCartOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              className="cart-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              aria-label="سلة التسوق"
              aria-modal="true"
              role="dialog"
            >
              <div className="drawer-header">
                <div>
                  <span className="section-kicker">اختياراتك</span>
                  <h2>سلة التسوق <span>({cartCount})</span></h2>
                </div>
                <button className="icon-button" onClick={() => setCartOpen(false)} aria-label="إغلاق">
                  <X size={20} />
                </button>
              </div>
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <div className="empty-bag"><ShoppingCart size={30} /></div>
                  <b>سلتك لسه فاضية</b>
                  <p>ابدأ بإضافة المنتجات اللي عجبتك.</p>
                  <button className="primary-button" onClick={() => setCartOpen(false)}>تصفح المنتجات</button>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    <AnimatePresence initial={false}>
                      {cart.map((item) => (
                        <CartItem
                          key={item.id}
                          item={item}
                          onUpdateQuantity={updateQuantity}
                          onRemoveItem={(id) => setCart((current) => current.filter((entry) => entry.id !== id))}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                  <div className="cart-summary">
                    <div className="shipping-note"><Check size={16} /> توصيل سريع وآمن</div>
                    <div className="summary-line"><span>المجموع الفرعي</span><b>{formatPrice(cartTotal)}</b></div>
                    <div className="summary-line muted"><span>التوصيل</span><span>يُحسب عند الدفع</span></div>
                    <div className="summary-total"><span>الإجمالي</span><b>{formatPrice(cartTotal)}</b></div>
                    <button className="checkout-button" onClick={() => setNotice('قريباً: إتمام عملية الشراء')}>
                      إتمام الشراء <ArrowLeft size={17} />
                    </button>
                  </div>
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <span className="toast-check"><Check size={15} /></span>{notice}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;