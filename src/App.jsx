import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  setCustomerAuthExpiredHandler,
} from "./services/api";

import ProductSection from "./components/ProductSection";
import ProductDetails from "./components/ProductDetails";
import CustomerLogin from "./components/CustomerLogin";
import Checkout from "./components/Checkout";
import CartDrawer from "./components/CartDrawer";
import CustomerAccount from "./components/CustomerAccount";
import AdminLogin from "./components/AdminLogin";
import AdminProducts from "./components/AdminProducts";
import AdminOrders from "./components/AdminOrders";

import "./App.css";

// Safely checks the exp claim in a JWT without needing any extra package.
const isJwtExpired = (jwt) => {
  if (!jwt) {
    return true;
  }

  try {
    const payload = JSON.parse(
      atob(
        jwt
          .split(".")[1]
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      )
    );

    if (!payload?.exp) {
      return false;
    }

    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

function App() {
  // ============================================================
  // CART
  // ============================================================

  const [cart, setCart] = useState([]);

  const [cartOpen, setCartOpen] =
    useState(false);

  // ============================================================
  // PRODUCT DETAILS
  // ============================================================

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  // ============================================================
  // CUSTOMER AUTH
  // ============================================================

  const [loginOpen, setLoginOpen] =
    useState(false);

  const [customer, setCustomer] =
    useState(null);

  const [token, setToken] =
    useState(null);

  // ============================================================
  // CUSTOMER ACCOUNT
  // ============================================================

  const [accountOpen, setAccountOpen] =
    useState(false);

  // ============================================================
  // CHECKOUT
  // ============================================================

  const [checkoutOpen, setCheckoutOpen] =
    useState(false);

  const checkoutOpenRef = useRef(false);

  const [pendingCheckout, setPendingCheckout] =
    useState(false);

  // ============================================================
  // ORDER SUCCESS
  // ============================================================

  const [orderSuccess, setOrderSuccess] =
    useState(null);

  // ============================================================
  // ADMIN AUTH
  // ============================================================

  const [adminLoginOpen, setAdminLoginOpen] =
    useState(false);

  const [adminDashboardOpen, setAdminDashboardOpen] =
    useState(false);

  const [admin, setAdmin] =
    useState(null);

  const [adminToken, setAdminToken] =
    useState(null);

  // ============================================================
  // ADMIN SECTION
  // ============================================================

  const [adminSection, setAdminSection] =
    useState("dashboard");

  // ============================================================
  // RESTORE LOGIN
  // ============================================================

  useEffect(() => {
    // ----------------------------------------------------------
    // RESTORE CUSTOMER LOGIN
    // ----------------------------------------------------------

    const savedToken =
      localStorage.getItem(
        "yoroCustomerToken"
      );

    const savedCustomer =
      localStorage.getItem(
        "yoroCustomer"
      );

    if (savedToken && !isJwtExpired(savedToken)) {
      setToken(savedToken);
    } else if (savedToken) {
      localStorage.removeItem("yoroCustomerToken");
      localStorage.removeItem("yoroCustomer");
    }

    if (savedCustomer && savedToken && !isJwtExpired(savedToken)) {
      try {
        setCustomer(
          JSON.parse(savedCustomer)
        );
      } catch {
        localStorage.removeItem(
          "yoroCustomer"
        );
      }
    }

    // ----------------------------------------------------------
    // RESTORE ADMIN LOGIN
    // ----------------------------------------------------------

    const savedAdminToken =
      localStorage.getItem(
        "yoroAdminToken"
      );

    const savedAdmin =
      localStorage.getItem(
        "yoroAdmin"
      );

    if (savedAdminToken) {
      setAdminToken(savedAdminToken);
    }

    if (savedAdmin) {
      try {
        setAdmin(
          JSON.parse(savedAdmin)
        );
      } catch {
        localStorage.removeItem(
          "yoroAdmin"
        );
      }
    }
  }, []);

  // ============================================================
  // CUSTOMER SESSION EXPIRY
  // ============================================================

  useEffect(() => {
    setCustomerAuthExpiredHandler(() => {
      // Clear the invalid customer session everywhere.
      localStorage.removeItem("yoroCustomerToken");
      localStorage.removeItem("yoroCustomer");

      setToken(null);
      setCustomer(null);
      setAccountOpen(false);

      const wasCheckingOut = checkoutOpenRef.current;
      checkoutOpenRef.current = false;
      setCheckoutOpen(false);
      setPendingCheckout(wasCheckingOut);

      // Give the customer a direct way to sign in again.
      setLoginOpen(true);
    });

    return () => {
      setCustomerAuthExpiredHandler(null);
    };
  }, []);

  // ============================================================
  // CART COUNT
  // ============================================================

  const cartCount = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total +
        Number(item.quantity),
      0
    );
  }, [cart]);

  // ============================================================
  // ADD TO CART
  // ============================================================

  const handleAddToCart = (product) => {
    setCart((currentCart) => {
      const existing =
        currentCart.find(
          (item) =>
            item.productId ===
            product.productId
        );

      if (existing) {
        return currentCart.map(
          (item) =>
            item.productId ===
            product.productId
              ? {
                  ...item,
                  quantity:
                    item.quantity + 1,
                }
              : item
        );
      }

      return [
        ...currentCart,
        {
          ...product,
          quantity: 1,
        },
      ];
    });

    setCartOpen(true);
  };

  // ============================================================
  // PRODUCT DETAILS
  // ============================================================

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  // ============================================================
  // INCREASE QUANTITY
  // ============================================================

  const handleIncrease = (
    productId
  ) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.productId ===
        productId
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  // ============================================================
  // DECREASE QUANTITY
  // ============================================================

  const handleDecrease = (
    productId
  ) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.productId ===
          productId
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  };

  // ============================================================
  // REMOVE FROM CART
  // ============================================================

  const handleRemove = (
    productId
  ) => {
    setCart((currentCart) =>
      currentCart.filter(
        (item) =>
          item.productId !==
          productId
      )
    );
  };

  // ============================================================
  // CUSTOMER LOGIN SUCCESS
  // ============================================================

  const handleLoginSuccess = (
    data
  ) => {
    console.log(
      "Customer login successful:",
      data
    );

    // Save JWT in React state
    setToken(data.token);

    // Save customer information
    if (data.customer) {
      setCustomer(data.customer);
    }

    // Save customer JWT
    localStorage.setItem(
      "yoroCustomerToken",
      data.token
    );

    // Save customer object
    if (data.customer) {
      localStorage.setItem(
        "yoroCustomer",
        JSON.stringify(
          data.customer
        )
      );
    }

    // Close login modal
    setLoginOpen(false);

    // Continue checkout if user
    // was trying to checkout
    if (pendingCheckout) {
      setPendingCheckout(false);

      setCartOpen(false);

      setCheckoutOpen(true);
    }
  };

  // ============================================================
  // CUSTOMER LOGOUT
  // ============================================================

  const handleLogout = () => {
    localStorage.removeItem(
      "yoroCustomerToken"
    );

    localStorage.removeItem(
      "yoroCustomer"
    );

    setToken(null);

    setCustomer(null);

    setAccountOpen(false);

    checkoutOpenRef.current = false;
    setCheckoutOpen(false);

    setPendingCheckout(false);
  };

  // ============================================================
  // CUSTOMER ACCOUNT
  // ============================================================

  const handleAccount = () => {
    /*
     * IMPORTANT:
     *
     * The JWT token is the actual authentication.
     * We should NOT require both:
     *
     * token + customer
     *
     * because customer is only cached profile data.
     */

    if (token && !isJwtExpired(token)) {
      setAccountOpen(true);
      return;
    }

    // Token is missing or already expired.
    handleLogout();
    setLoginOpen(true);
  };

  // ============================================================
  // CHECKOUT
  // ============================================================

  const handleCheckout = () => {
    setCartOpen(false);

    /*
     * Checkout requires an authenticated
     * customer.
     */

    if (!token || isJwtExpired(token)) {
      handleLogout();
      setPendingCheckout(true);
      setLoginOpen(true);
      return;
    }

    checkoutOpenRef.current = true;
    setCheckoutOpen(true);
  };

  // ============================================================
  // ORDER SUCCESS
  // ============================================================

  const handleOrderSuccess = (
    order
  ) => {
    setCart([]);

    checkoutOpenRef.current = false;
    setCheckoutOpen(false);

    setOrderSuccess(order);
  };

  // ============================================================
  // ADMIN LOGIN OPEN
  // ============================================================

  const handleAdminOpen = () => {
    setAdminLoginOpen(true);
  };

  // ============================================================
  // ADMIN LOGIN SUCCESS
  // ============================================================

  const handleAdminLoginSuccess = (
    data
  ) => {
    console.log(
      "Admin login successful:",
      data
    );

    setAdminToken(data.token);

    setAdmin(data.admin);

    localStorage.setItem(
      "yoroAdminToken",
      data.token
    );

    localStorage.setItem(
      "yoroAdmin",
      JSON.stringify(
        data.admin
      )
    );

    setAdminLoginOpen(false);

    setAdminSection("dashboard");

    setAdminDashboardOpen(true);
  };

  // ============================================================
  // ADMIN LOGOUT
  // ============================================================

  const handleAdminLogout = () => {
    localStorage.removeItem(
      "yoroAdminToken"
    );

    localStorage.removeItem(
      "yoroAdmin"
    );

    setAdminToken(null);

    setAdmin(null);

    setAdminDashboardOpen(false);

    setAdminSection("dashboard");
  };

  // ============================================================
  // ESCAPE KEY
  // ============================================================

  useEffect(() => {
    const handleEscape = (
      event
    ) => {
      if (
        event.key === "Escape"
      ) {
        setCartOpen(false);

        setLoginOpen(false);

        setAccountOpen(false);

        setSelectedProduct(null);

        checkoutOpenRef.current = false;
        setCheckoutOpen(false);

        setOrderSuccess(null);

        setPendingCheckout(false);

        setAdminLoginOpen(false);

        setAdminDashboardOpen(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="app">

      {/* ======================================================
          NAVBAR
      ====================================================== */}

      <header className="navbar">

        {/* LOGO */}

        <a
          href="#home"
          className="logo"
          aria-label="Yoro Home"
        >
          <span className="logo-dot" />
          yoro
          <span>.</span>
        </a>

        {/* NAVIGATION */}

        <nav className="nav-links">

          <a href="#home">
            Home
          </a>

          <a href="#shop">
            Shop
          </a>

          <a href="#about">
            About
          </a>

          {/* ADMIN */}

          <button
            type="button"
            className="admin-nav-link"
            onClick={
              handleAdminOpen
            }
            style={{
              background:
                "none",
              border: "none",
              cursor:
                "pointer",
              fontFamily:
                "inherit",
            }}
          >
            Admin
          </button>

        </nav>

        {/* ACTIONS */}

        <div className="nav-actions">

          {/* SEARCH */}

          <button
            type="button"
            className="icon-button"
            aria-label="Search"
            title="Search"
          >
            ⌕
          </button>

          {/* CUSTOMER ACCOUNT / LOGIN */}

          <button
            type="button"
            className="icon-button user-button"
            onClick={handleAccount}
            title={
              token && !isJwtExpired(token)
                ? "My Account"
                : "Login"
            }
            aria-label={
              token && !isJwtExpired(token)
                ? "My Account"
                : "Login"
            }
          >
            {token && !isJwtExpired(token)
              ? "Account"
              : "Login"}
          </button>

          {/* CART */}

          <button
            type="button"
            className="cart-button"
            onClick={() =>
              setCartOpen(true)
            }
            aria-label="Open cart"
          >
            <span>
              🛍
            </span>

            <span>
              Cart
            </span>

            {cartCount > 0 && (
              <b className="cart-count">
                {cartCount}
              </b>
            )}
          </button>

        </div>

      </header>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main>

        {/* HERO */}

        <section
          className="hero"
          id="home"
        >

          <div className="hero-content">

            <div className="eyebrow">
              ✨ NEW DROP — 2026
            </div>

            <h1>
              Your style.
              <br />

              <span>
                Your rules.
              </span>
            </h1>

            <p>
              Everyday essentials for
              people who don't want to
              look like everybody else.
            </p>

            <div className="hero-buttons">

              <a
                href="#shop"
                className="primary-button"
              >
                Shop the drop
                <span>→</span>
              </a>

            </div>

            <div className="hero-stats">

              <div>
                <strong>
                  10K+
                </strong>

                <span>
                  Happy shoppers
                </span>
              </div>

              <div>
                <strong>
                  4.9/5
                </strong>

                <span>
                  Average rating
                </span>
              </div>

              <div>
                <strong>
                  24h
                </strong>

                <span>
                  Fast dispatch
                </span>
              </div>

            </div>

          </div>

          {/* HERO IMAGE */}

          <div className="hero-visual">

            <div className="hero-card">

              <img
                src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85"
                alt="Yoro fashion"
              />

              <div className="floating-card">

                <span>
                  Trending now
                </span>

                <strong>
                  Streetwear '26
                </strong>

                <div className="mini-stars">
                  ⭐⭐⭐⭐⭐
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* PRODUCTS */}

        <ProductSection
          onAddToCart={
            handleAddToCart
          }
          onProductClick={
            handleProductClick
          }
        />

      </main>

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer
        className="footer"
        id="about"
      >

        <span>
          © 2026 Yoro
        </span>

        <h2>
          Yoro.
        </h2>

        <p>
          Built with React + ASP.NET Core.
        </p>

      </footer>

      {/* ======================================================
          PRODUCT DETAILS
      ====================================================== */}

      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() =>
            setSelectedProduct(null)
          }
          onAddToCart={(product) => {
            handleAddToCart(product);
            setSelectedProduct(null);
          }}
        />
      )}

      {/* ======================================================
          CART
      ====================================================== */}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() =>
            setCartOpen(false)
          }
          onIncrease={
            handleIncrease
          }
          onDecrease={
            handleDecrease
          }
          onRemove={
            handleRemove
          }
          onCheckout={
            handleCheckout
          }
        />
      )}

      {/* ======================================================
          CUSTOMER LOGIN
      ====================================================== */}

      {loginOpen && (
        <CustomerLogin
          onClose={() => {
            setLoginOpen(false);

            setPendingCheckout(false);
          }}
          onLoginSuccess={
            handleLoginSuccess
          }
        />
      )}

      {/* ======================================================
          CUSTOMER ACCOUNT
      ====================================================== */}

      {accountOpen && (
        <CustomerAccount
          token={token}
          customer={customer}
          onClose={() =>
            setAccountOpen(false)
          }
          onLogout={
            handleLogout
          }
        />
      )}

      {/* ======================================================
          CHECKOUT
      ====================================================== */}

      {checkoutOpen && (
        <Checkout
          cart={cart}
          customer={customer}
          token={token}
          onClose={() => {
            checkoutOpenRef.current = false;
            setCheckoutOpen(false);
          }}
          onOrderSuccess={
            handleOrderSuccess
          }
        />
      )}

      {/* ======================================================
          ORDER SUCCESS
      ====================================================== */}

      {orderSuccess && (
        <div className="success-overlay">

          <div className="success-modal">

            <div className="success-icon">
              ✓
            </div>

            <span className="success-eyebrow">
              ORDER CONFIRMED
            </span>

            <h2>
              You're all set.
            </h2>

            <p>
              Thanks for shopping with
              Yoro. Your order has been
              successfully placed.
            </p>

            {orderSuccess.orderId && (
              <div className="success-order-number">
                Order #
                {orderSuccess.orderId}
              </div>
            )}

            <button
              type="button"
              className="primary-button"
              onClick={() =>
                setOrderSuccess(null)
              }
            >
              Continue shopping
              <span>→</span>
            </button>

          </div>

        </div>
      )}

      {/* ======================================================
          ADMIN LOGIN
      ====================================================== */}

      {adminLoginOpen && (
        <AdminLogin
          onClose={() =>
            setAdminLoginOpen(false)
          }
          onLoginSuccess={
            handleAdminLoginSuccess
          }
        />
      )}

      {/* ======================================================
          ADMIN DASHBOARD
      ====================================================== */}

      {adminDashboardOpen && (
        <div className="admin-dashboard-overlay">

          <div className="admin-dashboard">

            {/* ADMIN HEADER */}

            <div className="admin-dashboard-header">

              <div>

                <span className="admin-login-eyebrow">
                  YORO ADMIN PANEL
                </span>

                <h1>
                  Dashboard.
                </h1>

                <p>
                  Welcome,{" "}
                  <strong>
                    {admin?.username}
                  </strong>
                </p>

              </div>

              <button
                type="button"
                className="admin-logout-button"
                onClick={
                  handleAdminLogout
                }
              >
                Log out
              </button>

            </div>

            {/* ADMIN NAVIGATION */}

            <div className="admin-dashboard-nav">

              <button
                type="button"
                className={
                  adminSection ===
                  "dashboard"
                    ? "admin-tab active"
                    : "admin-tab"
                }
                onClick={() =>
                  setAdminSection(
                    "dashboard"
                  )
                }
              >
                Dashboard
              </button>

              <button
                type="button"
                className={
                  adminSection ===
                  "products"
                    ? "admin-tab active"
                    : "admin-tab"
                }
                onClick={() =>
                  setAdminSection(
                    "products"
                  )
                }
              >
                Products
              </button>

              <button
                type="button"
                className={
                  adminSection ===
                  "orders"
                    ? "admin-tab active"
                    : "admin-tab"
                }
                onClick={() =>
                  setAdminSection(
                    "orders"
                  )
                }
              >
                Orders
              </button>

            </div>

            {/* ADMIN CONTENT */}

            <div className="admin-dashboard-content">

              {/* ==================================================
                  DASHBOARD
              ================================================== */}

              {adminSection ===
                "dashboard" && (
                <div className="admin-dashboard-card">

                  <span className="admin-login-eyebrow">
                    OVERVIEW
                  </span>

                  <h2>
                    Admin panel is ready.
                  </h2>

                  <p>
                    Manage your Yoro
                    products and orders
                    from this panel.
                  </p>

                  <p>
                    Admin ID:{" "}
                    <strong>
                      {admin?.adminId}
                    </strong>
                  </p>

                  <div className="admin-quick-actions">

                    <button
                      type="button"
                      onClick={() =>
                        setAdminSection(
                          "products"
                        )
                      }
                    >
                      Manage products
                      <span>→</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAdminSection(
                          "orders"
                        )
                      }
                    >
                      Manage orders
                      <span>→</span>
                    </button>

                  </div>

                </div>
              )}

              {/* ==================================================
                  PRODUCTS
              ================================================== */}

              {adminSection ===
                "products" && (
                <AdminProducts
                  token={adminToken}
                />
              )}

              {/* ==================================================
                  ORDERS
              ================================================== */}

              {adminSection ===
                "orders" && (
                <AdminOrders
                  token={adminToken}
                />
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;