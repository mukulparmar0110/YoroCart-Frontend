function CartDrawer({
  cart,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
  onCheckout,
}) {
  const cartCount = cart.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price) *
        item.quantity,
    0
  );

  const shipping =
    subtotal >= 999 || subtotal === 0
      ? 0
      : 99;

  const total =
    subtotal + shipping;

  const remainingForFreeShipping =
    Math.max(
      0,
      999 - subtotal
    );

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString(
      "en-IN"
    )}`;

  return (
    <>
      {/* ======================================================
          OVERLAY
      ====================================================== */}

      <div
        className="cart-overlay"
        onClick={onClose}
      />

      {/* ======================================================
          CART DRAWER
      ====================================================== */}

      <aside
        className="cart-drawer cart-drawer-open"
        aria-label="Shopping cart"
      >

        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="cart-drawer-header">

          <div>

            <span className="cart-drawer-eyebrow">
              YOUR BAG
            </span>

            <h2>
              Cart{" "}
              {cartCount > 0 && (
                <span>
                  ({cartCount})
                </span>
              )}
            </h2>

          </div>

          <button
            type="button"
            className="cart-close-button"
            onClick={onClose}
            aria-label="Close cart"
          >
            ×
          </button>

        </div>

        {/* ====================================================
            EMPTY CART
        ==================================================== */}

        {cart.length === 0 && (
          <div className="cart-empty">

            <div className="cart-empty-icon">
              🛍
            </div>

            <h3>
              Your cart is empty.
            </h3>

            <p>
              Looks like you haven't
              added anything yet.
            </p>

            <button
              type="button"
              className="cart-shop-button"
              onClick={onClose}
            >
              Start shopping
              <span>→</span>
            </button>

          </div>
        )}

        {/* ====================================================
            CART ITEMS
        ==================================================== */}

        {cart.length > 0 && (
          <>

            <div className="cart-items">

              {cart.map((item) => (

                <div
                  className="cart-item"
                  key={item.productId}
                >

                  {/* PRODUCT IMAGE */}

                  <div className="cart-item-image">

                    <img
                      src={
                        item.productImage
                      }
                      alt={
                        item.productName
                      }
                    />

                  </div>

                  {/* PRODUCT DETAILS */}

                  <div className="cart-item-details">

                    <div className="cart-item-top">

                      <div>

                        <span>
                          YORO COLLECTION
                        </span>

                        <h3>
                          {
                            item.productName
                          }
                        </h3>

                      </div>

                      <button
                        type="button"
                        className="cart-remove-button"
                        onClick={() =>
                          onRemove(
                            item.productId
                          )
                        }
                        aria-label={`Remove ${item.productName}`}
                      >
                        ×
                      </button>

                    </div>

                    <strong className="cart-item-price">
                      {formatPrice(
                        item.price
                      )}
                    </strong>

                    {/* QUANTITY */}

                    <div className="cart-quantity-row">

                      <div className="quantity-control">

                        <button
                          type="button"
                          onClick={() =>
                            onDecrease(
                              item.productId
                            )
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>
                          {
                            item.quantity
                          }
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            onIncrease(
                              item.productId
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                      </div>

                      <strong>
                        {formatPrice(
                          Number(
                            item.price
                          ) *
                            item.quantity
                        )}
                      </strong>

                    </div>

                  </div>

                </div>

              ))}

            </div>

            {/* ==================================================
                CART SUMMARY
            ================================================== */}

            <div className="cart-summary">

              <div className="cart-summary-row">

                <span>
                  Subtotal
                </span>

                <strong>
                  {formatPrice(
                    subtotal
                  )}
                </strong>

              </div>

              <div className="cart-summary-row">

                <span>
                  Shipping
                </span>

                <strong>
                  {shipping === 0
                    ? "FREE"
                    : formatPrice(
                        shipping
                      )}
                </strong>

              </div>

              {subtotal > 0 &&
                subtotal < 999 && (
                  <p className="shipping-message">
                    Add{" "}
                    {formatPrice(
                      remainingForFreeShipping
                    )}{" "}
                    more for free shipping.
                  </p>
                )}

              {subtotal >= 999 && (
                <p className="shipping-message">
                  🎉 You qualify for free
                  shipping.
                </p>
              )}

              <div className="cart-total-row">

                <span>
                  Total
                </span>

                <strong>
                  {formatPrice(
                    total
                  )}
                </strong>

              </div>

              <button
                type="button"
                className="checkout-button"
                onClick={onCheckout}
              >
                Checkout
                <span>→</span>
              </button>

            </div>

          </>
        )}

      </aside>
    </>
  );
}

export default CartDrawer;