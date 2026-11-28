import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartItem from './components/CartItem';
import type { CartProduct, Product } from './types';

const products: Product[] = [
  {
    id: 1, title: 'سماعات لاسلكية', description: 'صوت واضح وتصميم مريح للاستخدام اليومي.',
    price: 59.99, discountPercentage: 15, rating: 4.8, stock: 18, category: 'إلكترونيات',
    thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 2, title: 'ساعة ذكية', description: 'تابع نشاطك وإشعاراتك بتصميم أنيق.',
    price: 89.5, discountPercentage: 10, rating: 4.7, stock: 9, category: 'إلكترونيات',
    thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 3, title: 'حقيبة يومية', description: 'مساحة عملية وخامة متينة لكل مشاويرك.',
    price: 45, discountPercentage: 0, rating: 4.6, stock: 24, category: 'إكسسوارات',
    thumbnail: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 4, title: 'نظارة شمسية', description: 'إطلالة عصرية وحماية مريحة في الأيام المشمسة.',
    price: 34.99, discountPercentage: 20, rating: 4.5, stock: 14, category: 'إكسسوارات',
    thumbnail: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 5, title: 'كاميرا فورية', description: 'احتفظ باللحظات الجميلة بطباعة فورية.',
    price: 110, discountPercentage: 12, rating: 4.9, stock: 7, category: 'إلكترونيات',
    thumbnail: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 6, title: 'حذاء رياضي', description: 'خفيف ومريح للحركة والتمارين اليومية.',
    price: 72, discountPercentage: 0, rating: 4.4, stock: 20, category: 'أزياء',
    thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 7, title: 'مصباح مكتبي', description: 'إضاءة لطيفة تساعدك على التركيز والعمل.',
    price: 39.5, discountPercentage: 8, rating: 4.6, stock: 16, category: 'المنزل',
    thumbnail: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 8, title: 'كوب حراري', description: 'حافظ على مشروبك بدرجة الحرارة التي تحبها.',
    price: 24.99, discountPercentage: 0, rating: 4.3, stock: 32, category: 'المنزل',
    thumbnail: 'https://images.unsplash.com/photo-1514228742587-6b1558f7e4b2?auto=format&fit=crop&w=700&q=80',
  },
];

const CART_KEY = 'beta-app-cart';
const FAVORITES_KEY = 'beta-app-favorites';

function readStorage<T,>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function priceAfterDiscount(product: Product): number {
  return product.price * (1 - (product.discountPercentage || 0) / 100);
}

export default function App() {
  const [cart, setCart] = useState<CartProduct[]>(() => readStorage(CART_KEY, []));
  const [favorites, setFavorites] = useState<number[]>(() => readStorage(FAVORITES_KEY, []));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('الكل');
  const [sortOrder, setSortOrder] = useState('featured');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // تستمر الواجهة بالعمل حتى عند تعطيل التخزين المحلي.
    }
  }, [cart, favorites]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('.search-input')?.focus();
      }
      if (event.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + priceAfterDiscount(item) * item.quantity, 0),
    [cart],
  );

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory = category === 'الكل' || product.category === category;
      const searchableText = `${product.title} ${product.description} ${product.category}`.toLowerCase();
      return matchesCategory && searchableText.includes(query.trim().toLowerCase());
    });

    if (favoritesOnly) {
      result = result.filter((product) => favorites.includes(product.id));
    }
    if (sortOrder === 'asc') {
      result = [...result].sort((a, b) => priceAfterDiscount(a) - priceAfterDiscount(b));
    }
    if (sortOrder === 'desc') {
      result = [...result].sort((a, b) => priceAfterDiscount(b) - priceAfterDiscount(a));
    }
    return result;
  }, [category, favorites, favoritesOnly, query, sortOrder]);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      return existing
        ? current.map((item) => item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item)
        : [...current, { ...product, quantity: 1 }];
    });
    setNotice(`تمت إضافة ${product.title} إلى السلة`);
  };

  const updateQuantity = (id: number, quantity: number) => {
    setCart((current) => quantity < 1
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, quantity } : item));
  };

  const toggleFavorite = (product: Product) => {
    setFavorites((current) => current.includes(product.id)
      ? current.filter((id) => id !== product.id)
      : [...current, product.id]);
  };

  const toggleFavorites = () => {
    setFavoritesOnly((current) => !current);
    setCategory('الكل');
    setQuery('');
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setFavoritesOnly(false);
    setCategory('الكل');
    setQuery('');
  };

  return (
    <div className="store-shell" dir="rtl">
      <Navbar
        cartItemCount={cartCount}
        favoriteCount={favorites.length}
        favoritesActive={favoritesOnly}
        onToggleCart={() => setCartOpen(true)}
        onToggleFavorites={toggleFavorites}
      />

      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span aria-hidden="true">✦</span> اختيارات مميزة، كل يوم</div>
            <h1>اختار اللي <span>يشبهك.</span><br />والباقي علينا.</h1>
            <p>اكتشف منتجات مختارة بعناية، بأسعار تحبها وتجربة تسوق بسيطة وممتعة.</p>
            <a className="hero-cta" href="#products">ابدأ التسوق <span aria-hidden="true">←</span></a>
            <div className="hero-proof">
              <span className="proof-stars" aria-label="خمسة من خمسة">★★★★★</span>
              <span>تجربة تسوق تستاهل</span>
              <span className="proof-divider" />
              <b>اختيارات تتجدد كل يوم</b>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-glass-card">
              <span className="hero-card-label">اختيار الأسبوع</span>
              <div className="hero-product-icon">✧</div>
              <div className="hero-card-bottom"><span>اكتشف الجديد</span><span className="hero-arrow">←</span></div>
            </div>
            <div className="floating-tag tag-sale"><span>خصومات</span><b>حتى ٢٠٪</b></div>
            <div className="floating-tag tag-fast"><span className="fast-dot" /> تجربة تسوق سهلة</div>
            <span className="hero-sparkle sparkle-a">✦</span>
          </div>
        </section>

        <section className="catalog wrap" id="products">
          <div className="catalog-heading">
            <div>
              <span className="section-kicker">{favoritesOnly ? 'اختياراتك المحفوظة' : 'تسوق براحتك'}</span>
              <h2>منتجات <span>{favoritesOnly ? 'المفضلة' : 'تستاهل'}</span></h2>
              <p>لقينا لك حاجات حلوة — اختار اللي يناسبك.</p>
            </div>
            <div className="catalog-count"><span className="count-dot" />{filteredProducts.length.toLocaleString('ar-EG')} منتج</div>
          </div>

          <div className="filters-panel">
            <label className="search-box">
              <span className="search-symbol" aria-hidden="true">⌕</span>
              <input
                className="search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="بتدور على إيه؟"
                aria-label="ابحث عن منتج"
              />
              {query && (
                <button className="clear-search" onClick={() => setQuery('')} aria-label="مسح البحث">×</button>
              )}
              <kbd>⌘ K</kbd>
            </label>
            <label className="sort-select">
              <span aria-hidden="true">↕</span>
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="ترتيب المنتجات">
                <option value="featured">الترتيب: المميزة</option>
                <option value="asc">السعر: من الأقل</option>
                <option value="desc">السعر: من الأعلى</option>
              </select>
              <span aria-hidden="true">⌄</span>
            </label>
          </div>

          {!favoritesOnly && (
            <div className="category-row" aria-label="التصنيفات">
              {['الكل', ...Array.from(new Set(products.map((product) => product.category)))].map((item) => (
                <button
                  key={item}
                  className={`category-chip ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                  index={index}
                  favorite={favorites.includes(product.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="status-card empty-card">
              <div className="empty-illustration" aria-hidden="true">⌕</div>
              <b>{favoritesOnly ? 'لسه مفيش منتجات في المفضلة' : 'مفيش منتجات بالاسم ده'}</b>
              <p>{favoritesOnly ? 'اضغط على القلب في أي منتج عشان تحفظه هنا.' : 'جرّب كلمة تانية أو اختار تصنيف مختلف.'}</p>
              <button onClick={resetFilters}>عرض كل المنتجات</button>
            </div>
          )}
        </section>

        <footer className="footer wrap">
          <a href="#top" className="footer-brand"><span className="brand-mark small">B</span> Beta App</a>
          <span>تسوق أذكى، كل يوم.</span>
          <span>© 2026 Beta App Store</span>
        </footer>
      </main>

      {cartOpen && (
        <div className="drawer-layer">
          <button className="drawer-backdrop" aria-label="إغلاق السلة" onClick={() => setCartOpen(false)} />
          <aside className="cart-drawer" aria-label="سلة التسوق" role="dialog" aria-modal="true">
            <div className="drawer-header">
              <div><span className="drawer-kicker">مشترياتك</span><h2>سلة التسوق <span>({cartCount})</span></h2></div>
              <button className="close-drawer" onClick={() => setCartOpen(false)} aria-label="إغلاق">×</button>
            </div>
            {cart.length === 0 ? (
              <div className="cart-empty">
                <div className="empty-illustration" aria-hidden="true">🛍</div>
                <b>سلتك لسه فاضية</b>
                <p>ابدأ أضف المنتجات اللي عجبتك.</p>
                <button onClick={() => setCartOpen(false)}>اكتشف المنتجات</button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onUpdateQuantity={updateQuantity}
                      onRemoveItem={(id) => updateQuantity(id, 0)}
                    />
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>المجموع الفرعي</span><b>${cartTotal.toFixed(2)}</b></div>
                  <div><span>الشحن</span><b className="free-shipping">مجاني</b></div>
                  <div className="cart-total"><span>الإجمالي</span><b>${cartTotal.toFixed(2)}</b></div>
                  <button
                    className="checkout-button"
                    onClick={() => setNotice('تم تجهيز طلبك — إتمام الشراء غير متاح في المعاينة')}
                  >
                    إتمام الشراء <span>←</span>
                  </button>
                  <p>الشحن مجاني على جميع الطلبات</p>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {notice && <div className="toast" role="status"><span>✓</span>{notice}</div>}
    </div>
  );
}