import { useMemo, useState } from "react";
import { api } from "../services/api";

function Checkout({
  cart,
  customer,
  token,
  onClose,
  onOrderSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subtotal = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total +
        Number(item.price) *
          Number(item.quantity),
      0
    );
  }, [cart]);

  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  const handlePlaceOrder = async () => {
    if (!token || !customer) {
      setError(
        "Please login before placing your order."
      );
      return;
    }

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const order = {
        customerId: customer.customerId,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      console.log("Creating order:", order);

      const response = await api.createOrder(
        order,
        token
      );

      console.log("Order created:", response);

      onOrderSuccess(response);
    } catch (err) {
      console.error("Order creation error:", err);

      setError(
        err.message ||
          "Unable to place your order."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-overlay">
      <div className="checkout-modal">
        <div className="checkout-header">
          <div>
            <span className="checkout-eyebrow">
              CHECKOUT
            </span>

            <h2>Complete your order.</h2>
          </div>

          <button
            type="button"
            className="checkout-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="checkout-content">
          {/* CUSTOMER */}
          <section className="checkout-card">
            <span className="checkout-label">
              CUSTOMER
            </span>

            <h3>{customer?.email}</h3>

            <p>
              Your order will be placed using
              this customer account.
            </p>
          </section>

          {/* PRODUCTS */}
          <section className="checkout-card">
            <div className="checkout-card-heading">
              <span className="checkout-label">
                YOUR ORDER
              </span>

              <span>
                {cart.length} item
                {cart.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="checkout-items">
              {cart.map((item) => (
                <div
                  className="checkout-item"
                  key={item.productId}
                >
                  <img
                    src={item.productImage}
                    alt={item.productName}
                  />

                  <div className="checkout-item-info">
                    <h4>{item.productName}</h4>
                    <span>Qty: {item.quantity}</span>
                  </div>

                  <strong>
                    ₹
                    {(
                      Number(item.price) *
                      Number(item.quantity)
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          {/* SUMMARY */}
          <section className="checkout-summary">
            <div>
              <span>Subtotal</span>
              <strong>
                ₹{subtotal.toLocaleString("en-IN")}
              </strong>
            </div>

            <div>
              <span>Shipping</span>
              <strong>
                {shipping === 0
                  ? "FREE"
                  : `₹${shipping}`}
              </strong>
            </div>

            <div className="checkout-total">
              <span>Total</span>
              <strong>
                ₹{total.toLocaleString("en-IN")}
              </strong>
            </div>
          </section>

          {shipping === 0 && (
            <div className="free-shipping-message">
              🎉 You unlocked free shipping.
            </div>
          )}

          {shipping > 0 && (
            <div className="shipping-message">
              Add ₹
              {(999 - subtotal).toLocaleString(
                "en-IN"
              )}{" "}
              more for free shipping.
            </div>
          )}

          {error && (
            <div className="checkout-error">
              {error}
            </div>
          )}

          <button
            type="button"
            className="place-order-btn"
            onClick={handlePlaceOrder}
            disabled={loading}
          >
            {loading ? (
              "Placing order..."
            ) : (
              <>
                Place order
                <span>→</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;