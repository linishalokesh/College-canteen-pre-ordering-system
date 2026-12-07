
import { useEffect, useState } from "react";

import { useCanteenData } from "../context/CanteenDataContext";
import FoodCard from "../components/FoodCard";

import grabbitLogo from "../assets/grabbit-logo.png";
import "../styles/student-menu.css";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function StudentMenu() {
  const { foods = [], categories = [] } = useCanteenData();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);

  // PROFILE AND ORDER HISTORY
  const [activeTab, setActiveTab] = useState("menu");
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState("");

  const savedUser = localStorage.getItem("grabbit_user");
  const currentUser = savedUser ? JSON.parse(savedUser) : {};

  const userId = currentUser.id ?? currentUser.user_id;
  const token = localStorage.getItem("grabbit_token");

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("grabbit_token");
    localStorage.removeItem("grabbit_user");

    window.location.href = "/login?role=student";
  };

  // FETCH PERSONALIZED RECOMMENDATIONS
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        if (!token || !userId) return;

        const response = await fetch(
          `${API_BASE}/api/recommendations/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Could not load recommendations");
        }

        setRecommendations(data.recommendations || []);

      } catch (error) {
        console.error("Recommendation fetch error:", error);
      } finally {
        setLoadingRecommendations(false);
      }
    };

    fetchRecommendations();
  }, []);

  // FETCH STUDENT ORDER HISTORY
  const fetchOrders = async () => {
    if (!token || !userId) {
      setOrderError("Please log in again to view your orders.");
      return;
    }

    setLoadingOrders(true);
    setOrderError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/orders/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch order history."
        );
      }

      const orderList = Array.isArray(data)
        ? data
        : data.orders || data.data || [];

      setOrders(orderList);

    } catch (error) {
      console.error("Order history error:", error);
      setOrderError(error.message);

    } finally {
      setLoadingOrders(false);
    }
  };

  // LOAD ORDERS WHEN PROFILE IS OPENED
  useEffect(() => {
    if (activeTab === "profile") {
      fetchOrders();
    }
  }, [activeTab]);

  // CATEGORY FILTERING
  const categoryNames = [
    "All",
    ...categories
      .map((category) =>
        typeof category === "string"
          ? category
          : category.category_name || category.name
      )
      .filter(Boolean)
  ];

  const filteredFoods = foods.filter((food) => {
    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    const matchesSearch = (food.name || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase().trim());

    return matchesCategory && matchesSearch;
  });

  // ADD FOOD TO CART
  const addToCart = (food) => {
    if (!food.available) return;

    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => item.foodId === food.id
      );

      if (existingItem) {
        return previousCart.map((item) =>
          item.foodId === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousCart,
        { foodId: food.id, quantity: 1 }
      ];
    });
  };

  // INCREASE QUANTITY
  const increaseQuantity = (foodId) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.foodId === foodId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (foodId) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.foodId === foodId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // EMPTY CART
  const emptyCart = () => setCart([]);

  // CART ITEMS
  const cartItems = cart
    .map((item) => {
      const food = foods.find(
        (food) => food.id === item.foodId
      );

      return food
        ? { ...food, quantity: item.quantity }
        : null;
    })
    .filter(Boolean);

  // CART COUNT
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // CART TOTAL
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  // CHECKOUT AND PLACE ORDER
  const checkout = async () => {
    if (!cartItems.length) {
      alert("Your cart is empty!");
      return;
    }

    setIsCheckingOut(true);

    try {
      const token = localStorage.getItem("grabbit_token");
      const savedUser = localStorage.getItem("grabbit_user");

      if (!token || !savedUser) {
        throw new Error(
          "Please log in again to place your order."
        );
      }

      const user = JSON.parse(savedUser);
      const userId = user.id ?? user.user_id;

      if (!userId) {
        throw new Error(
          "Unable to identify your account. Please log in again."
        );
      }

      const response = await fetch(
        `${API_BASE}/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            user_id: userId,
            items: cartItems.map((item) => ({
              food_id: Number(item.food_id ?? item.id),
              quantity: item.quantity
            }))
          })
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Unable to place your order."
        );
      }

      alert(
        `Order placed successfully!\nOrder ID: ${
          data.order_id ?? data.order?.order_id ?? "Confirmed"
        }\nTotal: ₹${
          data.total_amount ?? cartTotal
        }`
      );

      emptyCart();

      // UPDATE ORDER HISTORY IF PROFILE IS OPEN
      if (activeTab === "profile") {
        fetchOrders();
      }

    } catch (error) {
      console.error("Checkout error:", error);

      alert(
        error.message || "Checkout failed. Please try again."
      );

    } finally {
      setIsCheckingOut(false);
    }
  };

  // SCROLL TO MENU
  const scrollToMenu = () => {
    setActiveTab("menu");

    setTimeout(() => {
      document
        .getElementById("explore-menu")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // ORDER HISTORY HELPERS
  const completedOrders = orders.filter(
    (order) =>
      String(order.status || "").toLowerCase() === "completed"
  );

  const getOrderDate = (order) => {
    const date =
      order.order_date ||
      order.created_at ||
      order.date;

    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getOrderItems = (order) => {
    const items =
      order.items ||
      order.order_items ||
      [];

    if (Array.isArray(items) && items.length > 0) {
      return items.map((item) => {
        const name =
          item.food_name ||
          item.name ||
          item.item_name ||
          "Food item";

        return `${name} × ${item.quantity || 1}`;
      }).join(", ");
    }

    return order.item_names || "Order details unavailable";
  };

  const getOrderAmount = (order) => {
    return Number(
      order.total_amount ??
      order.total ??
      order.amount ??
      0
    ).toFixed(2);
  };

  const getStatusClass = (status) => {
    return String(status || "received")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  return (
    <main className="student-menu">

      {/* TOP NAVIGATION */}
      <header className="student-menu-header">

        <img
          src={grabbitLogo}
          alt="Grabbit"
          className="student-menu-logo"
        />

        <div className="student-campus-label">
          <span className="campus-status-dot"></span>
          <span>Your campus food stop</span>
        </div>

        <div className="student-header-actions">

          <button
            type="button"
            className={`student-profile-button ${
              activeTab === "profile" ? "active" : ""
            }`}
            onClick={() => setActiveTab("profile")}
          >
            My Profile
          </button>

        </div>

      </header>

      {activeTab === "menu" ? (
        <>

          {/* WELCOME BANNER */}
          <section className="student-hero">
            <div className="student-hero-content">

              <p className="student-eyebrow">
                GOOD FOOD. ZERO WAITING.
              </p>

              <h1>
                Hey there,
                <br />
                <span>Hungry student!</span>
              </h1>

              <p className="student-hero-description">
                Your favourite campus meals are just a few
                clicks away. Explore the menu and find
                something delicious today!
              </p>

              <button
                type="button"
                className="student-hero-button"
                onClick={scrollToMenu}
              >
                <span>Skip the Queue.</span> Grab Your Food.
              </button>

            </div>

            <div className="student-hero-art" aria-hidden="true">
              <span className="hero-sparkle sparkle-one">✦</span>
              <span className="hero-sparkle sparkle-two">✦</span>
              <span className="hero-sparkle sparkle-three">✳</span>

              <div className="student-bunny-circle">
                <span className="student-bunny">🐰</span>
              </div>
            </div>
          </section>

          {/* PERSONALIZED RECOMMENDATIONS */}
          {recommendations.length > 0 && (
            <section className="student-recommendations">

              <div className="student-recommendations-heading">
                <p className="student-eyebrow">
                  A LITTLE SOMETHING FOR YOU
                </p>

                <h2>
                  Picked for you<span> ♡</span>
                </h2>

                <p>
                  Delicious picks based on what you love.
                </p>
              </div>

              <div className="student-food-grid">
                {recommendations
                  .map((recommendedFood) => {
                    const food = foods.find(
                      (item) =>
                        Number(item.id) ===
                        Number(recommendedFood.food_id)
                    );

                    return food && food.available ? (
                      <FoodCard
                        key={food.id}
                        food={food}
                        onAddToCart={addToCart}
                      />
                    ) : null;
                  })}
              </div>

            </section>
          )}

          {/* FOOD MENU */}
          <section
            className="student-menu-content"
            id="explore-menu"
          >

            <div className="student-menu-title-row">

              <div>
                <p className="student-eyebrow">
                  MADE FRESH FOR YOU
                </p>

                <h2 className="student-section-title">
                  Explore the Menu<span>.</span>
                </h2>

                <p className="student-section-description">
                  Discover something tasty for your next campus break.
                </p>
              </div>

              <button
                type="button"
                className="student-items-count"
                onClick={() =>
                  document
                    .getElementById("student-cart")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <strong>{cartCount}</strong>
                <span>items</span>
              </button>

            </div>

            {/* SEARCH BAR */}
            <div className="student-menu-toolbar">
              <span className="student-search-icon">⌕</span>

              <input
                type="text"
                placeholder="Search for your favourites..."
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                aria-label="Search food"
              />

              {searchQuery && (
                <button
                  type="button"
                  className="student-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            {/* CATEGORIES */}
            <div className="student-category-list">
              {categoryNames.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    selectedCategory === category ? "active" : ""
                  }
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* FOOD CARDS */}
            {filteredFoods.length > 0 ? (
              <div className="student-food-grid">
                {filteredFoods.map((food) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="student-empty-state">
                <span className="student-empty-icon">🥣</span>
                <h3>No food items found</h3>
                <p>Try another search or category.</p>
              </div>
            )}

          </section>

          {/* SHOPPING CART */}
          <section
            className="student-cart-section"
            id="student-cart"
          >

            <div className="student-cart-heading">

              <div>
                <p className="student-eyebrow">
                  YOUR SELECTION
                </p>

                <h2>
                  Your Cart<span>.</span>
                </h2>
              </div>

              <span className="student-cart-count">
                {cartCount} items
              </span>

            </div>

            {cartItems.length === 0 ? (
              <div className="student-empty-state student-cart-empty">
                <span className="student-empty-icon">🛍️</span>
                <h3>Your cart is empty</h3>
                <p>Add something delicious from the menu!</p>
              </div>
            ) : (
              <>

                {/* CART ITEMS */}
                <div className="student-cart-items">
                  {cartItems.map((item) => (
                    <div
                      className="student-cart-item"
                      key={item.id}
                    >

                      <div className="student-cart-item-info">
                        <h3>{item.name}</h3>
                        <p>₹{item.price} each</p>
                      </div>

                      <div className="student-cart-quantity">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>

                      <strong className="student-cart-item-price">
                        ₹
                        {(
                          Number(item.price) * item.quantity
                        ).toFixed(2)}
                      </strong>

                    </div>
                  ))}
                </div>

                {/* TOTAL */}
                <div className="student-cart-total">
                  <span>Total Amount</span>
                  <strong>₹{cartTotal.toFixed(2)}</strong>
                </div>

                {/* CART ACTIONS */}
                <div className="student-cart-actions">

                  <button
                    type="button"
                    className="student-clear-cart"
                    onClick={emptyCart}
                    disabled={isCheckingOut}
                  >
                    Clear Cart
                  </button>

                  <button
                    type="button"
                    className="student-checkout-button"
                    onClick={checkout}
                    disabled={isCheckingOut}
                  >
                    {isCheckingOut
                      ? "Placing Order..."
                      : "Proceed to Checkout"}
                  </button>

                </div>

              </>
            )}

          </section>

        </>
      ) : (

        /* STUDENT PROFILE */
        <section className="student-profile-page">

          <div className="student-profile-heading">
            <p className="student-eyebrow">YOUR ACCOUNT</p>
            <h1>My Profile<span>.</span></h1>
            <p>View your account details and previous orders.</p>
          </div>

          {/* STUDENT DETAILS */}
          <div className="student-profile-details">

            <div className="student-profile-avatar">
              {(currentUser.name || "S").charAt(0).toUpperCase()}
            </div>

            <div className="student-profile-info">
              <h2>{currentUser.name || "Student"}</h2>
              <p>{currentUser.email || "Email unavailable"}</p>
              <span>Student Account</span>
            </div>

          </div>

          {/* ORDER STATISTICS */}
          <div className="student-profile-stats">

            <div className="student-profile-stat">
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
            </div>

            <div className="student-profile-stat">
              <span>Completed Orders</span>
              <strong>{completedOrders.length}</strong>
            </div>

          </div>

          {/* ORDER HISTORY */}
          <div className="student-order-history">

            <div className="student-order-heading">
              <div>
                <p className="student-eyebrow">YOUR ACTIVITY</p>
                <h2>Order History</h2>
              </div>

              <button
                type="button"
                className="student-order-refresh"
                onClick={fetchOrders}
                disabled={loadingOrders}
              >
                {loadingOrders ? "Loading..." : "Refresh"}
              </button>
            </div>

            {loadingOrders ? (
              <div className="student-profile-empty">
                Loading your orders...
              </div>
            ) : orderError ? (
              <div className="student-profile-empty">
                <p>{orderError}</p>
                <button
                  type="button"
                  onClick={fetchOrders}
                >
                  Try Again
                </button>
              </div>
            ) : orders.length === 0 ? (
              <div className="student-profile-empty">
                <h3>No orders yet</h3>
                <p>Your previous orders will appear here.</p>
              </div>
            ) : (
              <div className="student-order-list">

                {orders.map((order) => (
                  <article
                    className="student-order-card"
                    key={order.order_id ?? order.id}
                  >

                    <div className="student-order-card-top">

                      <div>
                        <strong>
                          Order #{order.order_id ?? order.id}
                        </strong>

                        <p>
                          {getOrderDate(order)}
                        </p>
                      </div>

                      <span
                        className={`student-order-status ${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status || "Received"}
                      </span>

                    </div>

                    <p className="student-order-items">
                      {getOrderItems(order)}
                    </p>

                    <div className="student-order-card-bottom">
                      <span>Total Amount</span>
                      <strong>₹{getOrderAmount(order)}</strong>
                    </div>

                  </article>
                ))}

              </div>
            )}

          </div>

          {/* PROFILE ACTIONS */}
          <div className="student-profile-actions">

            <button
              type="button"
              className="student-back-menu"
              onClick={() => setActiveTab("menu")}
            >
              ← Back to Menu
            </button>

            <button
              type="button"
              className="student-logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

        </section>

      )}

      {/* FOOTER */}
      <footer className="student-menu-footer">
        <span>MADE WITH ♥ FOR CAMPUS CRAVINGS</span>
        <span>GRABBIT © 2026</span>
      </footer>

    </main>
  );
}

export default StudentMenu;
