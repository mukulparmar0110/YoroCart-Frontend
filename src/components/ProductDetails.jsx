import { useState } from "react";

function ProductDetails({
  product,
  onClose,
  onAddToCart,
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  if (!product) {
    return null;
  }

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  return (
    <div className="product-details-overlay">
      <div className="product-details-modal">

        {/* HEADER */}

        <div className="product-details-header">
          <div>
            <span className="product-details-eyebrow">
              YORO COLLECTION
            </span>

            <h2>
              Product details.
            </h2>
          </div>

          <button
            type="button"
            className="product-details-close"
            onClick={onClose}
            aria-label="Close product details"
          >
            ×
          </button>
        </div>

        {/* CONTENT */}

        <div className="product-details-content">

          {/* IMAGE */}

          <div className="product-details-image-wrapper">

            {!imageLoaded && (
              <div className="product-details-skeleton" />
            )}

            <img
              src={product.productImage}
              alt={product.productName}
              onLoad={() => setImageLoaded(true)}
              style={{
                opacity: imageLoaded ? 1 : 0,
              }}
            />

            <div className="product-details-badge">
              YORO
            </div>

          </div>

          {/* INFORMATION */}

          <div className="product-details-info">

            <span className="product-details-category">
              YORO COLLECTION
            </span>

            <h1>
              {product.productName}
            </h1>

            <div className="product-details-rating">
              <span>★</span>
              <span>Yoro Pick</span>
            </div>

            <div className="product-details-price">
              ₹
              {Number(product.price).toLocaleString(
                "en-IN"
              )}
            </div>

            <div className="product-details-divider" />

            <p className="product-details-description">
              {product.description}
            </p>

            <div className="product-details-meta">

              <div>
                <span>COLLECTION</span>
                <strong>
                  Yoro Essentials
                </strong>
              </div>

              <div>
                <span>DELIVERY</span>
                <strong>
                  Fast dispatch
                </strong>
              </div>

              <div>
                <span>SHIPPING</span>
                <strong>
                  Free over ₹999
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="product-details-add-btn"
              onClick={handleAddToCart}
            >
              <span>⊞</span>
              Add to cart
              <span>→</span>
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

export default ProductDetails;