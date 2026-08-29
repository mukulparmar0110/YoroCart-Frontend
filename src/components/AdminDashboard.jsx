import { useState } from "react";
import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";

function AdminDashboard({
  token,
  admin,
  onLogout,
}) {
  const [activeSection, setActiveSection] =
    useState("dashboard");

  return (
    <div className="admin-dashboard">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="admin-dashboard-header">

        <div>
          <span className="admin-eyebrow">
            YORO ADMIN PANEL
          </span>

          <h1>
            Dashboard.
          </h1>

          <p>
            Welcome,{" "}
            <strong>
              {admin?.username || "admin"}
            </strong>
          </p>
        </div>

        <button
          type="button"
          className="admin-logout-button"
          onClick={onLogout}
        >
          Log out
        </button>

      </header>

      {/* =====================================================
          NAVIGATION
      ===================================================== */}

      <nav className="admin-navigation">

        <button
          type="button"
          className={
            activeSection === "dashboard"
              ? "admin-nav-button active"
              : "admin-nav-button"
          }
          onClick={() =>
            setActiveSection("dashboard")
          }
        >
          Dashboard
        </button>

        <button
          type="button"
          className={
            activeSection === "products"
              ? "admin-nav-button active"
              : "admin-nav-button"
          }
          onClick={() =>
            setActiveSection("products")
          }
        >
          Products
        </button>

        <button
          type="button"
          className={
            activeSection === "orders"
              ? "admin-nav-button active"
              : "admin-nav-button"
          }
          onClick={() =>
            setActiveSection("orders")
          }
        >
          Orders
        </button>

      </nav>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <main className="admin-dashboard-content">

        {/* ===================================================
            DASHBOARD HOME
        =================================================== */}

        {activeSection === "dashboard" && (
          <section className="admin-welcome-card">

            <span className="admin-eyebrow">
              OVERVIEW
            </span>

            <h2>
              Admin panel is ready.
            </h2>

            <p>
              Manage your Yoro products and
              customer orders from here.
            </p>

            <div className="admin-quick-actions">

              <button
                type="button"
                onClick={() =>
                  setActiveSection("products")
                }
              >
                Manage products
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveSection("orders")
                }
              >
                Manage orders
                <span>→</span>
              </button>

            </div>

          </section>
        )}

        {/* ===================================================
            PRODUCTS
        =================================================== */}

        {activeSection === "products" && (
          <AdminProducts
            token={token}
          />
        )}

        {/* ===================================================
            ORDERS
        =================================================== */}

        {activeSection === "orders" && (
          <AdminOrders
            token={token}
          />
        )}

      </main>

    </div>
  );
}

export default AdminDashboard;