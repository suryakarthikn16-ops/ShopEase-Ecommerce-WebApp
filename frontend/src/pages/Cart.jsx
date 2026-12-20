import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "https://shopease-ecommerce-webapp.onrender.com";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchCart = async () => {
    try {
      const response = await fetch(`${API}/api/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load cart");
      }

      setCart(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchCart();
  }, []);

  const updateQuantity = async (id, quantity) => {
    if (quantity < 1) return;

    try {
      const response = await fetch(`${API}/api/cart/update/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      fetchCart();
    } catch (error) {
      alert(error.message);
    }
  };

  const removeItem = async (id) => {
    try {
      const response = await fetch(`${API}/api/cart/remove/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      fetchCart();
    } catch (error) {
      alert(error.message);
    }
  };

  const checkout = async () => {
    if (cart.length === 0) return;

    try {
      const response = await fetch(`${API}/api/orders/checkout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      alert(`Order placed successfully! Order ID: ${data.orderId}`);

      fetchCart();
      navigate("/");
    } catch (error) {
      alert(error.message);
    }
  };

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  );

  if (loading) {
    return <h2 className="cart-loading">Loading your cart...</h2>;
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <Link to="/">← Continue Shopping</Link>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty!</h2>
          <p>Add some products to start shopping.</p>
          <Link to="/">Shop Now</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <img
                  src={item.image || "https://placehold.co/120x120"}
                  alt={item.name || item.product_name}
                />

                <div className="cart-item-info">
                  <h3>{item.name || item.product_name}</h3>

                  <p>
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, Number(item.quantity) - 1)
                      }
                      disabled={Number(item.quantity) <= 1}
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, Number(item.quantity) + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-button"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>

                <strong>
                  ₹{(
                    Number(item.price) * Number(item.quantity)
                  ).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Total Items</span>
              <span>
                {cart.reduce(
                  (sum, item) => sum + Number(item.quantity),
                  0
                )}
              </span>
            </div>

            <div className="summary-row">
              <span>Total Amount</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <button onClick={checkout}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;