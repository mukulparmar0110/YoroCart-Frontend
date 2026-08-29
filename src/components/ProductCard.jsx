import { useState } from "react";

function ProductCard({
  product,
  onAddToCart,
  onProductClick,
}) {
  const [imageLoaded, setImageLoaded] =
    useState(false);

  const handleAddToCart = (event) => {
    // IMPORTANT:
    // Prevent the card click from firing.
    event.stopPropagation();

    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleProductClick = () => {
    if (onProductClick) {
      onProductClick(product);
    }
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      handleProductClick();
    }
  };

  return (
    <article
      className="product-card"
      onClick={handleProductClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View ${product.productName} details`}
    >

      {/* Product Image */}

      <div className="product-image">

        {!imageLoaded && (
          <div className="skeleton-image" />
        )}

        <img
          src={product.productImage}
          alt={product.productName}
          onLoad={() => setImageLoaded(true)}
          style={{
            opacity: imageLoaded ? 1 : 0,
          }}
        />

        {/* Yoro Badge */}

        <div className="sale-badge">
          YORO
        </div>

        {/* Add to Cart */}

        <button
          type="button"
          className="quick-add"
          onClick={handleAddToCart}
        >
          <span>⊞</span>
          Add to cart
        </button>

      </div>

      {/* Product Information */}

      <div className="product-info">

        <div className="product-category">
          YORO COLLECTION
        </div>

        <h3>
          {product.productName}
        </h3>

        <div className="rating">
          <span>★</span>
          <span>Yoro Pick</span>
        </div>

        <div className="price">
          <strong>
            ₹
            {Number(product.price).toLocaleString(
              "en-IN"
            )}
          </strong>
        </div>

        <p>
          {product.description}
        </p>

      </div>

    </article>
  );
}

export default ProductCard;