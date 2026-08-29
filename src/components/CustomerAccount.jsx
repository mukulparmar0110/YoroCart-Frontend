import { useEffect, useState } from "react";
import { api } from "../services/api";

function CustomerAccount({
  token,
  customer,
  onClose,
  onLogout,
}) {
  const [profile, setProfile] = useState(
    customer || null
  );

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] =
    useState(true);

  const [error, setError] = useState("");
  const [ordersError, setOrdersError] =
    useState("");

  // ============================================================
  // LOAD ACCOUNT
  // ============================================================

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setOrdersLoading(false);

      setError(
        "Please sign in to view your account."
      );

      return;
    }

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await api.getMyProfile(token);

        setProfile(data);
      } catch (err) {
        console.error(
          "Profile loading error:",
          err
        );

        setError(
          err.message ||
            "Unable to load your account."
        );
      } finally {
        setLoading(false);
      }
    };

    const loadOrders = async () => {
      try {
        setOrdersLoading(true);
        setOrdersError("");

        const data =
          await api.getMyOrders(token);

        setOrders(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (err) {
        console.error(
          "Orders loading error:",
          err
        );

        setOrdersError(
          err.message ||
            "Unable to load your orders."
        );

        setOrders([]);
      } finally {
        setOrdersLoading(false);
      }
    };

    loadProfile();
    loadOrders();
  }, [token]);

  // ============================================================
  // FORMAT PRICE
  // ============================================================

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString(
      "en-IN"
    )}`;
  };

  // ============================================================
  // FORMAT DATE
  // ============================================================

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ============================================================
  // STATUS CLASS
  // ============================================================

  const getStatusClass = (status) => {
    if (!status) {
      return "account-order-status";
    }

    return `account-order-status status-${status.toLowerCase()}`;
  };

  return (
    <div
      className="account-overlay"
      onClick={onClose}
    >
      <div
        className="account-modal"
        onClick={(event) =>
          event.stopPropagation()
        }
      >

        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="account-header">

          <div>
            <span className="account-eyebrow">
              YOUR ACCOUNT
            </span>

            <h2>
              My account.
            </h2>
          </div>

          <button
            type="button"
            className="account-close"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        {/* ====================================================
            PROFILE LOADING
        ==================================================== */}

        {loading && (
          <div className="account-loading">
            Loading your account...
          </div>
        )}

        {/* ====================================================
            PROFILE ERROR
        ==================================================== */}

        {!loading && error && (
          <div className="account-error">
            {error}
          </div>
        )}

        {/* ====================================================
            ACCOUNT CONTENT
        ==================================================== */}

        {!loading &&
          !error &&
          profile && (
            <div className="account-content">

              {/* ==================================================
                  ACCOUNT DETAILS
              ================================================== */}

              <section className="account-card">

                <span className="account-label">
                  ACCOUNT DETAILS
                </span>

                <div className="account-detail">

                  <span>
                    Email
                  </span>

                  <strong>
                    {profile.email || "—"}
                  </strong>

                </div>

                <div className="account-detail">

                  <span>
                    Mobile
                  </span>

                  <strong>
                    {profile.mobileNo ||
                      "Not added"}
                  </strong>

                </div>

                <div className="account-detail">

                  <span>
                    Address
                  </span>

                  <strong>
                    {profile.address ||
                      "Not added"}
                  </strong>

                </div>

              </section>


              {/* ==================================================
                  MY ORDERS
              ================================================== */}

              <section className="account-card account-orders-card">

                <div className="account-orders-header">

                  <div>

                    <span className="account-label">
                      ORDER HISTORY
                    </span>

                    <h3>
                      My orders.
                    </h3>

                  </div>

                  {!ordersLoading && (
                    <span className="account-order-count">
                      {orders.length} order
                      {orders.length !== 1
                        ? "s"
                        : ""}
                    </span>
                  )}

                </div>


                {/* ORDER LOADING */}

                {ordersLoading && (
                  <div className="account-orders-loading">
                    Loading your orders...
                  </div>
                )}


                {/* ORDER ERROR */}

                {!ordersLoading &&
                  ordersError && (
                    <div className="account-orders-error">
                      {ordersError}
                    </div>
                  )}


                {/* NO ORDERS */}

                {!ordersLoading &&
                  !ordersError &&
                  orders.length === 0 && (
                    <div className="account-orders-empty">

                      <strong>
                        No orders yet.
                      </strong>

                      <span>
                        Your orders will appear
                        here after checkout.
                      </span>

                    </div>
                  )}


                {/* ORDERS */}

                {!ordersLoading &&
                  !ordersError &&
                  orders.length > 0 && (
                    <div className="account-orders-list">

                      {orders.map((order) => (

                        <article
                          className="account-order-card"
                          key={order.orderId}
                        >

                          {/* ORDER HEADER */}

                          <div className="account-order-header">

                            <div>

                              <span className="account-order-label">
                                ORDER
                              </span>

                              <strong>
                                #{order.orderId}
                              </strong>

                            </div>

                            <span
                              className={getStatusClass(
                                order.orderStatus
                              )}
                            >
                              {order.orderStatus}
                            </span>

                          </div>


                          {/* ORDER DATE */}

                          <div className="account-order-date">

                            {formatDate(
                              order.orderDate
                            )}

                          </div>


                          {/* ORDER ITEMS */}

                          <div className="account-order-items">

                            {order.items?.map(
                              (item) => (

                                <div
                                  className="account-order-item"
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


                          {/* ORDER TOTAL */}

                          <div className="account-order-total">

                            <span>
                              Total
                            </span>

                            <strong>
                              {formatPrice(
                                order.totalAmount
                              )}
                            </strong>

                          </div>

                        </article>

                      ))}

                    </div>
                  )}

              </section>


              {/* ==================================================
                  ACCOUNT INFORMATION
              ================================================== */}

              <section className="account-card account-info-card">

                <span className="account-label">
                  YORO ACCOUNT
                </span>

                <p>
                  Your account is used for
                  checkout and your orders.
                </p>

              </section>


              {/* ==================================================
                  LOGOUT
              ================================================== */}

              <button
                type="button"
                className="account-logout"
                onClick={onLogout}
              >
                Log out

                <span>
                  →
                </span>

              </button>

            </div>
          )}

      </div>
    </div>
  );
}

export default CustomerAccount;