import React from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartProduct } from '../types';

interface CartItemProps {
  item: CartProduct;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
}

const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemoveItem }) => {
  const price = item.price * (1 - (item.discountPercentage || 0) / 100);

  return (
    <motion.div
      className="cart-item"
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12, height: 0, marginBottom: 0 }}
      layout
    >
      <div className="cart-item-image"><img src={item.thumbnail} alt={item.title} /></div>
      <div className="cart-item-details">
        <div className="cart-item-title-row">
          <h3>{item.title}</h3>
          <button
            className="remove-item"
            onClick={() => onRemoveItem(item.id)}
            aria-label={`حذف ${item.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
        <b className="cart-item-price">${(price * item.quantity).toFixed(2)}</b>
        <div className="quantity-control">
          <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} aria-label="تقليل الكمية">
            <Minus size={13} />
          </button>
          <span>{item.quantity}</span>
          <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} aria-label="زيادة الكمية">
            <Plus size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItem;