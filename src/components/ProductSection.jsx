import { useEffect, useState } from "react";
import { api } from "../services/api";
import ProductCard from "./ProductCard";

function ProductSection({
  onAddToCart,
  onProductClick,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.getProducts();

      setProducts(data);
    } catch (err) {
      console.error(
        "Product loading error:",
        err
      );

      setError(
        err.message ||
          "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <section
      className="products-section"
      id="shop"
    >
      <div className="section-heading">

        <div>
          <span className="section-eyebrow">
            CURATED FOR YOU
          </span>

          <h2>
            Best sellers.
          </h2>
        </div>

        <button
          type="button"
          className="view-all-btn"
          onClick={() =>
            document
              .getElementById("shop")
              ?.scrollIntoView({
                behavior: "smooth",
              })
          }
        >
          View all
          <span>→</span>
        </button>

      </div>

      {/* LOADING */}

      {loading && (
        <div className="products-grid">

          {[1, 2, 3, 4].map(
            (item) => (
              <div
                className="product-skeleton-card"
                key={item}
              >
                <div className="skeleton-image" />

                <div className="skeleton-line large" />
                <div className="skeleton-line medium" />
                <div className="skeleton-line small" />
              </div>
            )
          )}

        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="products-error">

          <h3>
            Couldn't load products.
          </h3>

          <p>
            {error}
          </p>

          <button
            type="button"
            onClick={loadProducts}
          >
            Try again
          </button>

        </div>
      )}

      {/* PRODUCTS */}

      {!loading &&
        !error &&
        products.length > 0 && (
          <div className="products-grid">

            {products.map(
              (product) => (
                <ProductCard
                  key={product.productId}
                  product={product}
                  onAddToCart={
                    onAddToCart
                  }
                  onProductClick={
                    onProductClick
                  }
                />
              )
            )}

          </div>
        )}

      {/* EMPTY */}

      {!loading &&
        !error &&
        products.length === 0 && (
          <div className="products-empty">

            <h3>
              No products available.
            </h3>

            <p>
              Check back soon for
              the next Yoro drop.
            </p>

          </div>
        )}

    </section>
  );
}

export default ProductSection;