import { Link } from "react-router-dom";
import type { Product } from "@/types";
import { formatCurrency } from "@utils/index";
import Button from "./Button";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const details = `/products/${product.id}`;

  return (
    <article className="product-card">
      <Link to={details} className="product-card-image" aria-label={product.name}>
        <img src={product.image} alt="" loading="lazy" />
      </Link>
      <div className="product-card-body">
        <p className="store-eyebrow">{product.category}</p>
        <h3><Link to={details}>{product.name}</Link></h3>
        <p className="text-sm text-gray-600 mb-5">{product.description}</p>
        <div className="product-card-bottom">
          <p className="text-lg font-semibold">{formatCurrency(product.price)}</p>
          <Button variant="outline" size="small" disabled={!product.inStock} onClick={() => onAddToCart?.(product)}>
            {product.inStock ? "Adicionar" : "Indisponível"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
