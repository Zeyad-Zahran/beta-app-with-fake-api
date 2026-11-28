import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Menu, ShoppingBag, ShoppingCart } from 'lucide-react';

interface NavbarProps {
  cartItemCount: number;
  favoriteCount: number;
  favoritesActive: boolean;
  onToggleCart: () => void;
  onToggleFavorites: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  cartItemCount,
  favoriteCount,
  favoritesActive,
  onToggleCart,
  onToggleFavorites,
}) => (
  <motion.header
    className="topbar-wrap"
    initial={{ opacity: 0, y: -18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45 }}
  >
    <nav className="topbar wrap" aria-label="التنقل الرئيسي">
      <a href="#" className="brand" aria-label="Beta App Store">
        <span className="brand-mark"><ShoppingBag size={20} strokeWidth={2.2} /></span>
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
          <Heart size={19} fill={favoritesActive ? 'currentColor' : 'none'} />
          {favoriteCount > 0 && <span className="favorite-count">{favoriteCount}</span>}
        </button>
        <button
          className="cart-trigger"
          onClick={onToggleCart}
          aria-label={`فتح السلة، ${cartItemCount} منتج`}
        >
          <ShoppingCart size={18} />
          <span>سلة التسوق</span>
          <span className="cart-badge">{cartItemCount}</span>
        </button>
        <a className="mobile-menu" href="#products" aria-label="الانتقال للمنتجات">
          <Menu size={21} />
        </a>
      </div>
    </nav>
  </motion.header>
);

export default Navbar;