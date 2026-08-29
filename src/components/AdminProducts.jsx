import { useEffect, useState } from "react";
import { api } from "../services/api";

function AdminProducts({ token }) {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingProduct, setEditingProduct] =
    useState(null);

  const [form, setForm] = useState({
    productName: "",
    price: "",
    description: "",
    productImage: "",
  });

  // ============================================================
  // LOAD PRODUCTS
  // ============================================================

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await api.getAdminProducts(token);

      setProducts(data);
    } catch (err) {
      console.error(
        "Product loading error:",
        err
      );

      setError(
        err.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadProducts();
    }
  }, [token]);

  // ============================================================
  // FORM CHANGE
  // ============================================================

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ============================================================
  // RESET FORM
  // ============================================================

  const resetForm = () => {
    setForm({
      productName: "",
      price: "",
      description: "",
      productImage: "",
    });

    setEditingProduct(null);
    setError("");
  };

  // ============================================================
  // CREATE / UPDATE PRODUCT
  // ============================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!form.productName.trim()) {
        setError(
          "Product name is required."
        );
        return;
      }

      if (
        form.price === "" ||
        Number(form.price) < 0
      ) {
        setError(
          "Please enter a valid price."
        );
        return;
      }

      const product = {
        productName:
          form.productName.trim(),

        price: Number(form.price),

        description:
          form.description.trim(),

        productImage:
          form.productImage.trim(),
      };

      if (editingProduct) {
        await api.updateProduct(
          editingProduct.productId,
          product,
          token
        );

        setSuccess(
          "Product updated successfully."
        );
      } else {
        await api.createProduct(
          product,
          token
        );

        setSuccess(
          "Product created successfully."
        );
      }

      resetForm();

      await loadProducts();
    } catch (err) {
      console.error(
        "Product save error:",
        err
      );

      setError(
        err.message ||
          "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // EDIT PRODUCT
  // ============================================================

  const handleEdit = (product) => {
    setEditingProduct(product);

    setForm({
      productName:
        product.productName || "",

      price:
        product.price ?? "",

      description:
        product.description || "",

      productImage:
        product.productImage || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ============================================================
  // DELETE PRODUCT
  // ============================================================

  const handleDelete = async (product) => {
    const confirmed =
      window.confirm(
        `Delete "${product.productName}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.deleteProduct(
        product.productId,
        token
      );

      setSuccess(
        "Product deleted successfully."
      );

      if (
        editingProduct?.productId ===
        product.productId
      ) {
        resetForm();
      }

      await loadProducts();
    } catch (err) {
      console.error(
        "Product delete error:",
        err
      );

      setError(
        err.message ||
          "Unable to delete product."
      );
    }
  };

  // ============================================================
  // FORMAT PRICE
  // ============================================================

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString(
      "en-IN"
    )}`;
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <section className="admin-products">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="admin-section-header">

        <div>
          <span className="admin-eyebrow">
            INVENTORY
          </span>

          <h2>
            Products.
          </h2>

          <p>
            Manage the products available
            in your Yoro store.
          </p>
        </div>

        <div className="admin-product-count">
          {products.length} products
        </div>

      </div>

      {/* ======================================================
          MESSAGES
      ====================================================== */}

      {error && (
        <div className="admin-message admin-message-error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-message admin-message-success">
          {success}
        </div>
      )}

      {/* ======================================================
          PRODUCT FORM
      ====================================================== */}

      <div className="admin-product-form">

        <div className="admin-form-header">

          <div>
            <span className="admin-eyebrow">
              {editingProduct
                ? "EDIT PRODUCT"
                : "NEW PRODUCT"}
            </span>

            <h3>
              {editingProduct
                ? "Update product."
                : "Add a product."}
            </h3>
          </div>

          {editingProduct && (
            <button
              type="button"
              className="admin-secondary-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </div>

        <form
          onSubmit={handleSubmit}
          className="admin-product-form-grid"
        >

          <div className="admin-field">

            <label>
              Product name
            </label>

            <input
              type="text"
              name="productName"
              value={form.productName}
              onChange={handleChange}
              placeholder="Yoro Everyday Backpack"
            />

          </div>

          <div className="admin-field">

            <label>
              Price
            </label>

            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="1299"
              min="0"
              step="0.01"
            />

          </div>

          <div className="admin-field admin-field-full">

            <label>
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Minimal everyday backpack..."
              rows="4"
            />

          </div>

          <div className="admin-field admin-field-full">

            <label>
              Image URL
            </label>

            <input
              type="url"
              name="productImage"
              value={form.productImage}
              onChange={handleChange}
              placeholder="https://example.com/product.jpg"
            />

          </div>

          <div className="admin-form-actions">

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingProduct
                ? "Update product →"
                : "Add product →"}
            </button>

          </div>

        </form>

      </div>

      {/* ======================================================
          PRODUCT LIST
      ====================================================== */}

      <div className="admin-products-list">

        <div className="admin-list-header">

          <div>
            <span className="admin-eyebrow">
              PRODUCT CATALOG
            </span>

            <h3>
              All products.
            </h3>
          </div>

          <button
            type="button"
            className="admin-secondary-button"
            onClick={loadProducts}
          >
            Refresh
          </button>

        </div>

        {loading && (
          <div className="admin-loading">
            Loading products...
          </div>
        )}

        {!loading &&
          products.length === 0 && (
            <div className="admin-empty">
              No products found.
            </div>
          )}

        {!loading &&
          products.length > 0 && (
            <div className="admin-product-grid">

              {products.map((product) => (

                <article
                  className="admin-product-card"
                  key={product.productId}
                >

                  <div className="admin-product-image">

                    {product.productImage ? (
                      <img
                        src={
                          product.productImage
                        }
                        alt={
                          product.productName
                        }
                      />
                    ) : (
                      <div>
                        No image
                      </div>
                    )}

                  </div>

                  <div className="admin-product-content">

                    <span className="admin-product-id">
                      PRODUCT #
                      {product.productId}
                    </span>

                    <h4>
                      {product.productName}
                    </h4>

                    <strong>
                      {formatPrice(
                        product.price
                      )}
                    </strong>

                    <p>
                      {product.description ||
                        "No description."}
                    </p>

                    <div className="admin-product-actions">

                      <button
                        type="button"
                        className="admin-secondary-button"
                        onClick={() =>
                          handleEdit(
                            product
                          )
                        }
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="admin-danger-button"
                        onClick={() =>
                          handleDelete(
                            product
                          )
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>
          )}

      </div>

    </section>
  );
}

export default AdminProducts;