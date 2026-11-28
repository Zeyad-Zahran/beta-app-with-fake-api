import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Plus, Star } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onToggleFavorite: (product: Product) => void;
  favorite: boolean;
  index?: number;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onToggleFavorite,
  favorite,
  index = 0,
}) => {
  const discount = Math.round(product.discountPercentage || 0);
  const currentPrice = product.price * (1 - (product.discountPercentage || 0) / 100);

  return (
    <motion.article
      className="product-card"
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.035, 0.24) }}
      whileHover={{ y: -5 }}
    >
      <div className="product-image-wrap">
        {discount > 0 && <span className="discount-label">خصم {discount}%</span>}
        <button
          className={`product-favorite ${favorite ? 'is-active' : ''}`}
          onClick={() => onToggleFavorite(product)}
          aria-label={favorite ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
          aria-pressed={favorite}
        >
          <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="product-image"
          onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }}
        />
        {product.stock < 10 && product.stock > 0 && (
          <span className="stock-label">باقي {product.stock} فقط</span>
        )}
      </div>
      <div className="product-info">
        <div className="product-meta">
          <span className="product-category">{product.category.replaceAll('-', ' ')}</span>
          <span className="rating"><Star size={13} fill="currentColor" /> {Number(product.rating).toFixed(1)}</span>
        </div>
        <h3 title={product.title}>{product.title}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-buy-row">
          <div className="price-block">
            <b>${currentPrice.toFixed(2)}</b>
            {discount > 0 && <del>${product.price.toFixed(2)}</del>}
          </div>
          <motion.button
            className="add-button"
            onClick={() => onAddToCart(product)}
            whileTap={{ scale: 0.94 }}
            aria-label={`أضف ${product.title} إلى السلة`}
          >
            <Plus size={17} /><span>أضف للسلة</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;