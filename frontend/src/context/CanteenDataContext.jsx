
/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState } from "react";

const CanteenDataContext = createContext(null);

const API_BASE = "http://localhost:5001/api";

// AUTHENTICATION HEADERS

const getAuthHeaders = () => {
  const token = localStorage.getItem("grabbit_token");

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
};

const getJsonAuthHeaders = () => ({
  "Content-Type": "application/json",
  ...getAuthHeaders()
});

// FOOD IMAGES

export const FOOD_IMAGES = {
  dosa: "https://images.unsplash.com/photo-1743615467204-8fdaa85ff2db?auto=format&fit=crop&w=900&q=85",
  sandwich: "https://images.unsplash.com/photo-1641848421637-713a3eb9c6cc?auto=format&fit=crop&w=900&q=85",
  coffee: "https://images.unsplash.com/photo-1763142165538-75c2e0604868?auto=format&fit=crop&w=900&q=85",
  rice: "https://images.unsplash.com/photo-1762305194795-5e2ad8a146a3?auto=format&fit=crop&w=900&q=85",
  brownie: "https://images.unsplash.com/photo-1777647364657-2319b02095de?auto=format&fit=crop&w=900&q=85"
};

const categoryImages = {
  "South Indian": FOOD_IMAGES.dosa,
  "North Indian": FOOD_IMAGES.rice,
  "Quick Bites": FOOD_IMAGES.sandwich,
  Beverages: FOOD_IMAGES.coffee,
  Chinese: FOOD_IMAGES.rice,
  Desserts: FOOD_IMAGES.brownie,
  "Main Course": FOOD_IMAGES.rice
};

// DATABASE CATEGORY IDs

const initialCategories = [
  {
    id: 1,
    name: "Beverages",
    description: "Refreshing sips for every mood.",
    emoji: "🥤",
    color: "cat-yellow",
    image: FOOD_IMAGES.coffee
  },
  {
    id: 2,
    name: "South Indian",
    description: "Traditional flavours and regional favourites.",
    emoji: "🥞",
    color: "cat-sage",
    image: FOOD_IMAGES.dosa
  },
  {
    id: 3,
    name: "Chinese",
    description: "Delicious Chinese favourites.",
    emoji: "🥡",
    color: "cat-lavender",
    image: FOOD_IMAGES.rice
  },
  {
    id: 4,
    name: "North Indian",
    description: "Comforting meals packed with flavour.",
    emoji: "🍛",
    color: "cat-peach",
    image: FOOD_IMAGES.rice
  },
  {
    id: 5,
    name: "Quick Bites",
    description: "Perfect little bites between classes.",
    emoji: "🥪",
    color: "cat-lavender",
    image: FOOD_IMAGES.sandwich
  }
];

const initialFoods = [
  {
    id: 1,
    name: "Masala Dosa",
    category: "South Indian",
    price: 80,
    available: true,
    emoji: "🥞",
    color: "food-peach",
    image: FOOD_IMAGES.dosa
  },
  {
    id: 2,
    name: "Veg Sandwich",
    category: "Quick Bites",
    price: 65,
    available: true,
    emoji: "🥪",
    color: "food-sage",
    image: FOOD_IMAGES.sandwich
  },
  {
    id: 3,
    name: "Cold Coffee",
    category: "Beverages",
    price: 50,
    available: true,
    emoji: "☕",
    color: "food-lavender",
    image: FOOD_IMAGES.coffee
  },
  {
    id: 4,
    name: "Paneer Roll",
    category: "Quick Bites",
    price: 90,
    available: false,
    emoji: "🌯",
    color: "food-yellow",
    image: FOOD_IMAGES.sandwich
  },
  {
    id: 5,
    name: "Veg Fried Rice",
    category: "Chinese",
    price: 110,
    available: true,
    emoji: "🍚",
    color: "food-sage",
    image: FOOD_IMAGES.rice
  },
  {
    id: 6,
    name: "Chocolate Brownie",
    category: "Chinese",
    price: 70,
    available: true,
    emoji: "🍫",
    color: "food-peach",
    image: FOOD_IMAGES.brownie
  }
];

const initialOrders = [
  {
    id: "CN2041",
    customer: "Aarav Sharma",
    items: "2 × Masala Dosa",
    total: 160,
    time: "10:42 AM",
    date: "21 Nov 2026",
    status: "Received"
  },
  {
    id: "CN2042",
    customer: "Ananya Rao",
    items: "1 × Veg Sandwich",
    total: 65,
    time: "10:48 AM",
    date: "21 Nov 2026",
    status: "Preparing"
  },
  {
    id: "CN2043",
    customer: "Rohan Kumar",
    items: "2 × Cold Coffee",
    total: 100,
    time: "10:53 AM",
    date: "21 Nov 2026",
    status: "Ready"
  },
  {
    id: "CN2044",
    customer: "Meera Nair",
    items: "1 × Paneer Roll",
    total: 90,
    time: "11:02 AM",
    date: "21 Nov 2026",
    status: "Completed"
  },
  {
    id: "CN2045",
    customer: "Diya Kapoor",
    items: "1 × Veg Fried Rice",
    total: 110,
    time: "11:10 AM",
    date: "21 Nov 2026",
    status: "Rejected"
  },
  {
    id: "CN2046",
    customer: "Ishaan Rao",
    items: "1 × Chocolate Brownie",
    total: 70,
    time: "11:15 AM",
    date: "21 Nov 2026",
    status: "Completed"
  }
];

// LOCAL STORAGE

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() =>
    readStorage(key, initialValue)
  );

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Could not save canteen data:", error);
    }
  }, [key, value]);

  return [value, setValue];
}

// FOOD DATA MAPPING

function mapDatabaseFood(food) {
  const category = food.category_name || "Other";

  const oldFood = initialFoods.find(
    (item) => item.name === food.food_name
  );

  return {
    id: food.food_id,
    name: food.food_name,
    category,
    price: Number(food.price),
    available: Boolean(Number(food.availability)),
    description: food.description || "",
    image: food.image || categoryImages[category] || "",
    emoji: oldFood?.emoji || "🍽️",
    color: oldFood?.color || "food-sage"
  };
}

async function fetchFoodsFromDatabase() {
  const response = await fetch(`${API_BASE}/foods`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Could not fetch food items");
  }

  return (data.foods || []).map(mapDatabaseFood);
}

// ORDER DATA MAPPING

function formatOrderStatus(status) {
  const value = String(status || "pending").toLowerCase();

  const statuses = {
    pending: "Received",
    received: "Received",
    accepted: "Preparing",
    preparing: "Preparing",
    ready: "Ready",
    completed: "Completed",
    cancelled: "Rejected",
    rejected: "Rejected"
  };

  return statuses[value] || "Received";
}

function formatOrderItems(items) {
  if (typeof items === "string") {
    return items;
  }

  if (!Array.isArray(items) || items.length === 0) {
    return "Order items";
  }

  return items
    .map((item) => {
      const name =
        item.food_name ||
        item.name ||
        item.item_name ||
        "Food item";

      const quantity = Number(item.quantity || 1);

      return `${quantity} × ${name}`;
    })
    .join(", ");
}

function mapDatabaseOrder(order) {
  const createdAt = order.created_at
    ? new Date(order.created_at)
    : null;

  const validDate =
    createdAt && !Number.isNaN(createdAt.getTime());

  return {
    ...order,
    id: order.order_id ?? order.id,
    customer:
      order.customer_name ||
      order.user_name ||
      order.student_name ||
      order.name ||
      `Student #${order.user_id ?? "Unknown"}`,
    items: formatOrderItems(
      order.items || order.order_items || order.food_items
    ),
    total: Number(order.total_amount ?? order.total ?? 0),
    time: validDate
      ? createdAt.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit"
        })
      : "",
    date: validDate
      ? createdAt.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      : "",
    status: formatOrderStatus(
      order.order_status || order.status
    )
  };
}

// MAIN PROVIDER

export function CanteenDataProvider({ children }) {
  const [foods, setFoods] = usePersistentState(
    "grabbit-foods-v2",
    initialFoods
  );

  const [categories, setCategories] = usePersistentState(
    "grabbit-categories-v3",
    initialCategories
  );

  const [orders, setOrders] = usePersistentState(
    "grabbit-orders-v2",
    initialOrders
  );

  // FETCH FOOD ITEMS AND ORDERS

  useEffect(() => {
    let active = true;

    const fetchFoods = async () => {
      try {
        const databaseFoods = await fetchFoodsFromDatabase();

        if (active) {
          setFoods(databaseFoods);
        }
      } catch (error) {
        console.error("Food fetching error:", error);
      }
    };

    const fetchOrders = async () => {
  try {
    const token = localStorage.getItem("grabbit_token");
    const savedUser = localStorage.getItem("grabbit_user");

    if (!token || !savedUser) return;

    const user = JSON.parse(savedUser);
    const role = user.role?.toLowerCase();

    // Students must not fetch all orders.
    if (role === "student") return;

    if (role !== "admin" && role !== "canteen") return;

    const response = await fetch(`${API_BASE}/orders`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Could not fetch orders");
    }

    if (active) {
      setOrders((data.orders || []).map(mapDatabaseOrder));
    }
  } catch (error) {
    console.error("Order fetching error:", error);
  }
};
    fetchFoods();
    fetchOrders();

    const orderRefreshInterval = setInterval(fetchOrders, 10000);

    return () => {
      active = false;
      clearInterval(orderRefreshInterval);
    };
  }, [setFoods, setOrders]);

  // CATEGORY ID MAPPING

  const getCategoryId = (categoryName) => {
    const categoryIds = {
      Beverages: 1,
      "South Indian": 2,
      Chinese: 3,
      "North Indian": 4,
      "Quick Bites": 5
    };

    return categoryIds[categoryName] || null;
  };

  // CHECK LOGIN TOKEN

  const ensureAuthenticated = () => {
    const token = localStorage.getItem("grabbit_token");

    if (!token) {
      throw new Error("Authentication token missing. Please log in again.");
    }

    return token;
  };

  // REFRESH FOOD LIST FROM MYSQL

  const refreshFoods = async () => {
    const databaseFoods = await fetchFoodsFromDatabase();
    setFoods(databaseFoods);
  };

  // ADD FOOD TO MYSQL

  const addFood = async (food) => {
    try {
      ensureAuthenticated();

      const categoryId = getCategoryId(food.category);

      if (!categoryId) {
        throw new Error("Please select a valid database category.");
      }

      const response = await fetch(`${API_BASE}/foods`, {
        method: "POST",
        headers: getJsonAuthHeaders(),
        body: JSON.stringify({
          food_name: food.name.trim(),
          description: food.description || "",
          price: Number(food.price),
          image: categoryImages[food.category] || "",
          category_id: categoryId
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not add food");
      }

      await refreshFoods();

      return { success: true };
    } catch (error) {
      console.error("Add food error:", error);
      alert(error.message || "Could not add food");
      return { success: false };
    }
  };

  // UPDATE FOOD IN MYSQL

  const updateFood = async (id, changes) => {
    try {
      ensureAuthenticated();

      const categoryId = getCategoryId(changes.category);

      if (!categoryId) {
        throw new Error("Please select a valid database category.");
      }

      const response = await fetch(`${API_BASE}/foods/${id}`, {
        method: "PUT",
        headers: getJsonAuthHeaders(),
        body: JSON.stringify({
          food_name: changes.name.trim(),
          description: changes.description || "",
          price: Number(changes.price),
          image: categoryImages[changes.category] || "",
          category_id: categoryId
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update food");
      }

      await refreshFoods();

      return { success: true };
    } catch (error) {
      console.error("Update food error:", error);
      alert(error.message || "Could not update food");
      return { success: false };
    }
  };

  // DELETE FOOD FROM MYSQL

  const removeFood = async (id) => {
    try {
      ensureAuthenticated();

      const response = await fetch(`${API_BASE}/foods/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete food");
      }

      await refreshFoods();

      return { success: true };
    } catch (error) {
      console.error("Delete food error:", error);
      alert(error.message || "Could not delete food");
      return { success: false };
    }
  };

  // UPDATE FOOD AVAILABILITY IN MYSQL

  const toggleFoodAvailability = async (id) => {
    try {
      ensureAuthenticated();

      const food = foods.find(
        (item) => String(item.id) === String(id)
      );

      if (!food) {
        throw new Error("Food item not found.");
      }

      const response = await fetch(
        `${API_BASE}/foods/${id}/availability`,
        {
          method: "PATCH",
          headers: getJsonAuthHeaders(),
          body: JSON.stringify({
            availability: !food.available
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update availability");
      }

      await refreshFoods();

      return { success: true };
    } catch (error) {
      console.error("Availability update error:", error);
      alert(error.message || "Could not update availability");
      return { success: false };
    }
  };

  // CATEGORY MANAGEMENT
  // Categories remain locally managed because the backend
  // does not currently expose category CRUD endpoints.

  const addCategory = (category) => {
    const name = category.name.trim();

    if (
      categories.some(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      return {
        success: false,
        message: "Category already exists."
      };
    }

    setCategories((old) => [
      ...old,
      {
        ...category,
        id: Date.now(),
        name,
        color: category.color || "cat-sage",
        image: category.image || categoryImages[name] || ""
      }
    ]);

    return { success: true };
  };

  const updateCategory = (id, changes) => {
    const existing = categories.find(
      (category) => category.id === id
    );

    if (!existing) {
      return {
        success: false,
        message: "Category not found."
      };
    }

    const name = changes.name.trim();

    const duplicate = categories.some(
      (category) =>
        category.id !== id &&
        category.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      return {
        success: false,
        message: "Category already exists."
      };
    }

    setCategories((old) =>
      old.map((category) =>
        category.id === id
          ? {
              ...category,
              ...changes,
              name,
              image: categoryImages[name] || category.image
            }
          : category
      )
    );

    if (existing.name !== name) {
      setFoods((old) =>
        old.map((food) =>
          food.category === existing.name
            ? {
                ...food,
                category: name,
                image: categoryImages[name] || food.image
              }
            : food
        )
      );
    }

    return { success: true };
  };

  const removeCategory = (id) => {
    const category = categories.find(
      (item) => item.id === id
    );

    if (!category) {
      return {
        success: false,
        message: "Category not found."
      };
    }

    const linkedFoods = foods.filter(
      (food) => food.category === category.name
    );

    if (linkedFoods.length > 0) {
      return {
        success: false,
        message: `Move the ${linkedFoods.length} food item(s) in this category to another category before deleting it.`
      };
    }

    setCategories((old) =>
      old.filter((item) => item.id !== id)
    );

    return { success: true };
  };

  // ORDER MANAGEMENT

  const updateOrderStatus = async (id, status) => {
    try {
      ensureAuthenticated();

      const order = orders.find(
        (item) => String(item.id) === String(id)
      );

      if (!order) return false;

      const allowedTransitions = {
        Received: ["Preparing", "Rejected"],
        Preparing: ["Ready"],
        Ready: ["Completed"],
        Completed: [],
        Rejected: []
      };

      if (!allowedTransitions[order.status]?.includes(status)) {
        return false;
      }

      const backendStatuses = {
        Received: "pending",
        Preparing: "preparing",
        Ready: "ready",
        Completed: "completed",
        Rejected: "cancelled"
      };

      const response = await fetch(
        `${API_BASE}/orders/${id}/status`,
        {
          method: "PATCH",
          headers: getJsonAuthHeaders(),
          body: JSON.stringify({
            status: backendStatuses[status]
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update order status");
      }

      setOrders((old) =>
        old.map((item) =>
          String(item.id) === String(id)
            ? { ...item, status }
            : item
        )
      );

      return true;
    } catch (error) {
      console.error("Order status update error:", error);
      alert(error.message || "Could not update order status");
      return false;
    }
  };

  return (
    <CanteenDataContext.Provider
      value={{
        foods,
        categories,
        orders,
        addFood,
        updateFood,
        removeFood,
        toggleFoodAvailability,
        addCategory,
        updateCategory,
        removeCategory,
        updateOrderStatus
      }}
    >
      {children}
    </CanteenDataContext.Provider>
  );
}

// CUSTOM HOOK

export function useCanteenData() {
  const context = useContext(CanteenDataContext);

  if (!context) {
    throw new Error(
      "useCanteenData must be used within a CanteenDataProvider"
    );
  }

  return context;
}
