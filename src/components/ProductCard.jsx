import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { formatINR } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { BotanicalImage } from './BotanicalImage';

export function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useAuth();
  const wishlisted = isInWishlist(product._id);

  return (
    <article className="group bg-[#FFFFFF] border border-[#D8CEB9]/60 rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#EEECE1] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <BotanicalImage
            src={product.images?.[0]}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {product.discountPercent > 0 && (
          <span className="absolute top-3 left-3 bg-[#10291F]/90 text-[#F8F6EF] text-[11px] font-medium px-2 py-0.5 rounded tabular-nums tracking-wide">
            {product.discountPercent}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors border ${
            wishlisted
              ? 'bg-[#173D2C] text-[#F8F6EF] border-[#173D2C]'
              : 'bg-[#F8F6EF]/90 text-[#292D29] border-[#D8CEB9]/70 hover:bg-[#FFFFFF]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} strokeWidth={1.75} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#173D2C]/70 mb-1">
            {product.categoryName}
          </p>
          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-sans text-[15px] font-semibold text-[#292D29] group-hover:text-[#173D2C] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
            <span className="text-[15px] font-semibold text-[#10291F]">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-[#292D29]/50 line-through">{formatINR(product.originalPrice)}</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#292D29]/75 tabular-nums">
            <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]" />
            <span className="font-medium text-[#292D29]">{product.rating?.toFixed(1) || '4.8'}</span>
            <span>({product.reviewCount || 0})</span>
            {product.stock <= 0 && <span className="ml-auto text-[#B91C1C] font-medium">Out of Stock</span>}
          </div>
        </div>

        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product, 1)}
          className="w-full py-2.5 px-4 bg-[#173D2C] hover:bg-[#10291F] disabled:bg-[#D8CEB9] disabled:text-[#292D29]/50 text-[#F8F6EF] text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{product.stock > 0 ? 'Add to Cart' : 'Sold Out'}</span>
        </button>
      </div>
    </article>
  );
}
