interface NavbarProps {
  cartItemCount: number;
  favoriteCount: number;
  favoritesActive: boolean;
  onToggleCart: () => void;
  onToggleFavorites: () => void;
}

export default function Navbar({
  cartItemCount,
  favoriteCount,
  favoritesActive,
  onToggleCart,
  onToggleFavorites,
}: NavbarProps) {
  return (
    <header className="topbar-wrap" id="top">
      <nav className="topbar wrap" aria-label="التنقل الرئيسي">
        <a href="#top" className="brand" aria-label="Beta App Store">
          <span className="brand-mark">B</span>
          <span className="brand-name">Beta <b>App</b><small>STORE</small></span>
        </a>
        <div className="nav-links">
          <a className="nav-link selected" href="#products">المتجر</a>
          <a className="nav-link" href="#products">الأكثر مبيعاً</a>
          <a className="nav-link" href="#products">عروض اليوم <span className="nav-hot">جديد</span></a>
        </div>
        <div className="nav-actions">
          <button
            className={`nav-icon favorite-nav ${favoritesActive ? 'is-active' : ''}`}
            onClick={onToggleFavorites}
            aria-label={`المفضلة، ${favoriteCount} منتج`}
            aria-pressed={favoritesActive}
          >
            <span aria-hidden="true">{favoritesActive ? '♥' : '♡'}</span>
            {favoriteCount > 0 && <span className="favorite-count">{favoriteCount}</span>}
          </button>
          <button className="cart-trigger" onClick={onToggleCart} aria-label={`فتح السلة، ${cartItemCount} منتج`}>
            <span aria-hidden="true">▣</span>
            <span>سلة التسوق</span>
            <span className="cart-badge">{cartItemCount}</span>
          </button>
        </div>
      </nav>
    </header>
  );
}