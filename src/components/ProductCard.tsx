import { useState } from 'react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onToggleFavorite: (product: Product) => void;
  favorite: boolean;
  index?: number;
}

export default function ProductCard({
  product,
  onAddToCart,
  onToggleFavorite,
  favorite,
  index = 0,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const discount = Math.round(product.discountPercentage || 0);
  const currentPrice = product.price * (1 - (product.discountPercentage || 0) / 100);

  return (
    <article className="product-card" style={{ animationDelay: `${Math.min(index * 35, 240)}ms` }}>
      <div className="product-image-wrap">
        {discount > 0 && <span className="discount-label">خصم {discount}%</span>}
        <button
          className={`product-favorite ${favorite ? 'is-active' : ''}`}
          onClick={() => onToggleFavorite(product)}
          aria-label={favorite ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
          aria-pressed={favorite}
        >
          {favorite ? '♥' : '♡'}
        </button>
        {imageFailed ? (
          <div className="image-placeholder" role="img" aria-label={`صورة ${product.title}`}>✧</div>
        ) : (
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            className="product-image"
            onError={() => setImageFailed(true)}
          />
        )}
        {product.stock < 10 && product.stock > 0 && (
          <span className="stock-label">باقي {product.stock} فقط</span>
        )}
      </div>
      <div className="product-info">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="rating"><span aria-hidden="true">★</span> {product.rating.toFixed(1)}</span>
        </div>
        <h3 title={product.title}>{product.title}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-buy-row">
          <div className="price-block">
            <b>${currentPrice.toFixed(2)}</b>
            {discount > 0 && <del>${product.price.toFixed(2)}</del>}
          </div>
          <button className="add-button" onClick={() => onAddToCart(product)} aria-label={`أضف ${product.title} إلى السلة`}>
            <span aria-hidden="true">＋</span><span>أضف للسلة</span>
          </button>
        </div>
      </div>
    </article>
  );
}