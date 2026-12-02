
import { useState } from "react";
import { useCanteenData } from "../context/CanteenDataContext";
import FoodCard from "../components/FoodCard";
import "../styles/student-menu.css";

function StudentMenu() {
  const { foods = [], categories = [] } = useCanteenData();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const categoryNames = [
    "All",
    ...categories.map((category) =>
      typeof category === "string" ? category : category.category_name
    ).filter(Boolean)
  ];

  const filteredFoods = foods.filter((food) => {
    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    const matchesSearch = (food.name || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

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

  const increaseQuantity = (foodId) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.foodId === foodId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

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

  const emptyCart = () => setCart([]);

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

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const checkout = async () => {
    if (!cartItems.length) {
      alert("Your cart is empty!");
      return;
    }

    setIsCheckingOut(true);

    try {
      const response = await fetch(
        "http://localhost:5001/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user_id: 2,
            items: cartItems.map((item) => ({
              food_id: Number(item.food_id ?? item.id),
              quantity: item.quantity
            }))
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to place your order."
        );
      }

      alert(
        `Order placed successfully!\nOrder ID: ${data.order_id}\nTotal: ₹${data.total_amount}`
      );

      emptyCart();
    } catch (error) {
      console.error("Checkout error:", error);
      alert(error.message || "Checkout failed. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <main className="student-menu">
      <header className="student-menu-header">
        <div>
          <p>WELCOME TO GRABBIT</p>
          <h1>Discover your favourites.</h1>
          <p>Good food, less waiting.</p>
        </div>
      </header>

      <section className="student-menu-content">
        <div className="student-menu-toolbar">
          <input
            type="text"
            placeholder="Search for food..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>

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
            <h3>No food items found</h3>
            <p>Try another search or category.</p>
          </div>
        )}
      </section>

      <section className="student-cart-section" id="student-cart">
        <div className="student-cart-heading">
          <div>
            <p>YOUR SELECTION</p>
            <h2>Your Cart<span>.</span></h2>
          </div>
          <span>{cartCount} items</span>
        </div>

        {cartItems.length === 0 ? (
          <div className="student-empty-state">
            <h3>Your cart is empty</h3>
            <p>Add something delicious from the menu!</p>
          </div>
        ) : (
          <>
            <div className="student-cart-items">
              {cartItems.map((item) => (
                <div
                  className="student-cart-item"
                  key={item.id}
                >
                  <div>
                    <h3>{item.name}</h3>
                    <p>₹{item.price} each</p>
                  </div>

                  <div className="student-cart-quantity">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item.id)}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => increaseQuantity(item.id)}
                    >
                      +
                    </button>
                  </div>

                  <strong>
                    ₹{(Number(item.price) * item.quantity).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="student-cart-total">
              <span>Total Amount</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>

            <div className="student-cart-actions">
              <button
                type="button"
                onClick={emptyCart}
                disabled={isCheckingOut}
              >
                Clear Cart
              </button>

              <button
                type="button"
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
    </main>
  );
}

export default StudentMenu;
