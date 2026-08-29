import { useEffect, useState } from "react";
import { api } from "../services/api";

function AdminOrders({ token }) {
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingOrderId, setUpdatingOrderId] =
    useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await api.getOrders(token);

      setOrders(data);
    } catch (err) {
      console.error(
        "Orders loading error:",
        err
      );

      setError(
        err.message ||
          "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadOrders();
    }
  }, [token]);

  const updateStatus = async (
    orderId,
    status
  ) => {
    try {
      setUpdatingOrderId(orderId);
      setError("");

      await api.updateOrderStatus(
        orderId,
        status,
        token
      );

      await loadOrders();
    } catch (err) {
      console.error(
        "Order status error:",
        err
      );

      setError(
        err.message ||
          "Unable to update order."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString(
      "en-IN"
    )}`;
  };

  return (
    <section className="admin-orders">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="admin-section-header">

        <div>
          <span className="admin-section-eyebrow">
            ORDER MANAGEMENT
          </span>

          <h2>
            Orders.
          </h2>

          <p>
            View orders and update their
            delivery status.
          </p>
        </div>

        <div className="admin-product-count">
          {orders.length} order
          {orders.length !== 1
            ? "s"
            : ""}
        </div>

      </div>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="admin-message admin-message-error">
          {error}
        </div>
      )}

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && (
        <div className="admin-loading">
          Loading orders...
        </div>
      )}

      {/* =====================================================
          EMPTY
      ===================================================== */}

      {!loading &&
        orders.length === 0 && (
          <div className="admin-empty">
            No orders found.
          </div>
        )}

      {/* =====================================================
          ORDERS
      ===================================================== */}

      {!loading &&
        orders.length > 0 && (
          <div className="admin-orders-list">

            {orders.map((order) => (

              <article
                className="admin-order-card"
                key={order.orderId}
              >

                {/* ORDER HEADER */}

                <div className="admin-order-header">

                  <div>

                    <span className="admin-order-label">
                      ORDER
                    </span>

                    <h3>
                      #{order.orderId}
                    </h3>

                  </div>

                  <span className="admin-order-date">
                    {new Date(
                      order.orderDate
                    ).toLocaleString(
                      "en-IN"
                    )}
                  </span>

                </div>

                {/* ORDER INFO */}

                <div className="admin-order-info">

                  <div>
                    <span>
                      Customer ID
                    </span>

                    <strong>
                      {order.customerId}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Total
                    </span>

                    <strong>
                      {formatPrice(
                        order.totalAmount
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Status
                    </span>

                    <strong>
                      {order.orderStatus}
                    </strong>
                  </div>

                </div>

                {/* ORDER ITEMS */}

                <div className="admin-order-items">

                  <span className="admin-order-label">
                    ITEMS
                  </span>

                  {order.items?.map(
                    (item) => (

                      <div
                        className="admin-order-item"
                        key={
                          item.orderItemId
                        }
                      >

                        <div>
                          <strong>
                            {
                              item.productName
                            }
                          </strong>

                          <span>
                            Qty:{" "}
                            {
                              item.quantity
                            }
                          </span>
                        </div>

                        <strong>
                          {formatPrice(
                            item.subtotal
                          )}
                        </strong>

                      </div>

                    )
                  )}

                </div>

                {/* STATUS */}

                <div className="admin-order-status">

                  <label>
                    Update status
                  </label>

                  <select
                    value={
                      order.orderStatus
                    }
                    disabled={
                      updatingOrderId ===
                      order.orderId
                    }
                    onChange={(event) =>
                      updateStatus(
                        order.orderId,
                        event.target.value
                      )
                    }
                  >
                    <option value="Pending">
                      Pending
                    </option>

                    <option value="Confirmed">
                      Confirmed
                    </option>

                    <option value="Processing">
                      Processing
                    </option>

                    <option value="Shipped">
                      Shipped
                    </option>

                    <option value="Delivered">
                      Delivered
                    </option>

                    <option value="Cancelled">
                      Cancelled
                    </option>

                  </select>

                  {updatingOrderId ===
                    order.orderId && (
                    <span>
                      Updating...
                    </span>
                  )}

                </div>

              </article>

            ))}

          </div>
        )}

    </section>
  );
}

export default AdminOrders;