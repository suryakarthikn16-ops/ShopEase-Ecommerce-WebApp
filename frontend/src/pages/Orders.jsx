import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API = "https://shopease-ecommerce-webapp.onrender.com";

function Orders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API}/api/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders");
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2 className="cart-loading">Loading your orders...</h2>;
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h1>My Orders</h1>
        <Link to="/">← Continue Shopping</Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-cart">
          <h2>No orders yet!</h2>
          <p>Your orders will appear here after checkout.</p>
          <Link to="/">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order, index) => (
            <div className="order-card" key={`${order.order_id}-${index}`}>
              <div className="order-top">
                <h3>Order #{order.order_id}</h3>
                <span className={`order-status ${order.status?.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Product:</strong> {order.product_name}
                </p>

                <p>
                  <strong>Quantity:</strong> {order.quantity}
                </p>

                <p>
                  <strong>Price:</strong> ₹
                  {Number(order.price).toLocaleString("en-IN")}
                </p>

                <p>
                  <strong>Total Amount:</strong> ₹
                  {Number(order.total_amount).toLocaleString("en-IN")}
                </p>

                <p>
                  <strong>Order Date:</strong>{" "}
                  {new Date(order.created_at).toLocaleDateString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;