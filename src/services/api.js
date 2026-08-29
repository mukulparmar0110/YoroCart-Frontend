const API_BASE_URL =
  "https://yorocart-api.onrender.com/api";


// ============================================================
// CUSTOMER AUTH EXPIRATION HANDLER
// ============================================================

let customerAuthExpiredHandler = null;


export const setCustomerAuthExpiredHandler = (
  handler
) => {
  customerAuthExpiredHandler = handler;
};


const notifyCustomerAuthExpired = () => {
  if (
    typeof customerAuthExpiredHandler ===
    "function"
  ) {
    customerAuthExpiredHandler();
  }
};


// ============================================================
// ERROR MESSAGE HELPER
// ============================================================

const getErrorMessage = async (
  response,
  fallbackMessage
) => {
  try {
    const text = await response.text();

    if (!text) {
      return fallbackMessage;
    }

    try {
      const data = JSON.parse(text);

      if (data?.message) {
        return data.message;
      }

      if (data?.Message) {
        return data.Message;
      }

      if (data?.title) {
        return data.title;
      }

      if (data?.errors) {
        return JSON.stringify(data.errors);
      }
    } catch {
      // Response is plain text
    }

    return text;

  } catch {
    return fallbackMessage;
  }
};


// ============================================================
// API
// ============================================================

export const api = {

  // ==========================================================
  // PRODUCTS
  // GET /api/Products
  // ==========================================================

  getProducts: async () => {

    const response = await fetch(
      `${API_BASE_URL}/Products`
    );

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(
          response,
          "Failed to fetch products."
        )
      );
    }

    return response.json();
  },


  // ==========================================================
  // CUSTOMER LOGIN
  // POST /api/Customers/login
  // ==========================================================

  loginCustomer: async (
    credentials
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Customers/login`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body: JSON.stringify(
          credentials
        ),
      }
    );

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(
          response,
          "Login failed."
        )
      );
    }

    return response.json();
  },


  // ==========================================================
  // CUSTOMER PROFILE
  // GET /api/Customers/me
  // ==========================================================

  getMyProfile: async (
    token
  ) => {

    if (!token) {
      throw new Error(
        "Customer authentication token is missing."
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/Customers/me`,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    // JWT expired / invalid

    if (response.status === 401) {

      notifyCustomerAuthExpired();

      throw new Error(
        "Your customer session has expired. Please log in again."
      );
    }


    // Valid token but wrong role

    if (response.status === 403) {

      throw new Error(
        "This account does not have customer access."
      );
    }


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to load your account."
        )
      );
    }

    return response.json();
  },


  // ==========================================================
  // CUSTOMER UPDATE PROFILE
  // PUT /api/Customers/me
  // ==========================================================

  updateMyProfile: async (
    customer,
    token
  ) => {

    if (!token) {

      throw new Error(
        "Customer authentication token is missing."
      );
    }


    const response = await fetch(
      `${API_BASE_URL}/Customers/me`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify(
          customer
        ),
      }
    );


    if (response.status === 401) {

      notifyCustomerAuthExpired();

      throw new Error(
        "Your customer session has expired. Please log in again."
      );
    }


    if (response.status === 403) {

      throw new Error(
        "This account does not have customer access."
      );
    }


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to update your account."
        )
      );
    }


    // Backend may return 204 No Content

    if (response.status === 204) {
      return true;
    }


    const text =
      await response.text();

    if (!text) {
      return true;
    }


    try {
      return JSON.parse(text);
    } catch {
      return true;
    }
  },


  // ==========================================================
  // CUSTOMER SIGNUP
  // POST /api/Customers
  // ==========================================================

  createCustomer: async (
    customer
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Customers`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body: JSON.stringify(
          customer
        ),
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to create account."
        )
      );
    }


    const text =
      await response.text();


    if (!text) {
      return true;
    }


    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  },


  // ==========================================================
  // CREATE ORDER
  // POST /api/Orders
  // ==========================================================

  createOrder: async (
    order,
    token
  ) => {

    if (!token) {

      throw new Error(
        "Please log in before placing an order."
      );
    }


    const response = await fetch(
      `${API_BASE_URL}/Orders`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify(
          order
        ),
      }
    );


    if (response.status === 401) {

      notifyCustomerAuthExpired();

      throw new Error(
        "Your customer session has expired. Please log in again."
      );
    }


    if (response.status === 403) {

      throw new Error(
        "You do not have permission to create an order."
      );
    }


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to create order."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // CUSTOMER MY ORDERS
  // GET /api/Orders/my-orders
  // ==========================================================

  getMyOrders: async (
    token
  ) => {

    if (!token) {

      throw new Error(
        "Customer authentication token is missing."
      );
    }


    const response = await fetch(
      `${API_BASE_URL}/Orders/my-orders`,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (response.status === 401) {

      notifyCustomerAuthExpired();

      throw new Error(
        "Your customer session has expired. Please log in again."
      );
    }


    if (response.status === 403) {

      throw new Error(
        "This account does not have customer access."
      );
    }


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to load your orders."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN LOGIN
  // POST /api/Admins/login
  // ==========================================================

  loginAdmin: async (
    credentials
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Admins/login`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body: JSON.stringify(
          credentials
        ),
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Admin login failed."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - GET ADMINS
  // GET /api/Admins
  // ==========================================================

  getAdmins: async (
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Admins`,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to load admins."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - CREATE ADMIN
  // POST /api/Admins
  // ==========================================================

  createAdmin: async (
    admin,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Admins`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify(
          admin
        ),
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to create admin."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - GET PRODUCTS
  // GET /api/Products
  // ==========================================================

  getAdminProducts: async (
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Products`,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to fetch products."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - CREATE PRODUCT
  // POST /api/Products
  // ==========================================================

  createProduct: async (
    product,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Products`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify(
          product
        ),
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to create product."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - UPDATE PRODUCT
  // PUT /api/Products/{id}
  // ==========================================================

  updateProduct: async (
    id,
    product,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Products/${id}`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify(
          product
        ),
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to update product."
        )
      );
    }


    return true;
  },


  // ==========================================================
  // ADMIN - DELETE PRODUCT
  // DELETE /api/Products/{id}
  // ==========================================================

  deleteProduct: async (
    id,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Products/${id}`,
      {
        method: "DELETE",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Unable to delete product."
        )
      );
    }


    return true;
  },


  // ==========================================================
  // ADMIN - GET ORDERS
  // GET /api/Orders
  // ==========================================================

  getOrders: async (
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Orders`,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to fetch orders."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - GET SINGLE ORDER
  // GET /api/Orders/{id}
  // ==========================================================

  getOrder: async (
    id,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Orders/${id}`,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to fetch order."
        )
      );
    }


    return response.json();
  },


  // ==========================================================
  // ADMIN - UPDATE ORDER STATUS
  // PUT /api/Orders/{id}/status
  // ==========================================================

  updateOrderStatus: async (
    id,
    status,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Orders/${id}/status`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify({
          orderStatus:
            status,
        }),
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to update order status."
        )
      );
    }


    const text =
      await response.text();


    if (!text) {
      return true;
    }


    try {
      return JSON.parse(text);
    } catch {
      return true;
    }
  },


  // ==========================================================
  // ADMIN - DELETE ORDER
  // DELETE /api/Orders/{id}
  // ==========================================================

  deleteOrder: async (
    id,
    token
  ) => {

    const response = await fetch(
      `${API_BASE_URL}/Orders/${id}`,
      {
        method: "DELETE",

        headers: {
          Accept:
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },
      }
    );


    if (!response.ok) {

      throw new Error(
        await getErrorMessage(
          response,
          "Failed to delete order."
        )
      );
    }


    return true;
  },
};