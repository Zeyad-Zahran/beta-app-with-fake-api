import type { CartProduct } from '../types';

interface CartItemProps {
  item: CartProduct;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemoveItem }: CartItemProps) {
  const price = item.price * (1 - (item.discountPercentage || 0) / 100);

  return (
    <article className="cart-item">
      <div className="cart-item-image">
        <img src={item.thumbnail} alt={item.title} />
      </div>
      <div className="cart-item-details">
        <div className="cart-item-title-row">
          <h3>{item.title}</h3>
          <button className="remove-item" onClick={() => onRemoveItem(item.id)} aria-label={`حذف ${item.title}`}>×</button>
        </div>
        <b className="cart-item-price">${(price * item.quantity).toFixed(2)}</b>
        <div className="quantity-control">
          <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} aria-label="تقليل الكمية">−</button>
          <span>{item.quantity}</span>
          <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} aria-label="زيادة الكمية">＋</button>
        </div>
      </div>
    </article>
  );
}