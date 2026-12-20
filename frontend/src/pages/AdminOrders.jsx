import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "https://shopease-ecommerce-webapp.onrender.com";

function AdminOrders() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || user?.role !== "Admin") {
      navigate("/");
      return;
    }

    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API}/api/orders/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch orders");
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      const response = await fetch(
        `${API}/api/orders/admin/update-status/${orderId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      alert(data.message);
      fetchOrders();
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return <h2 className="cart-loading">Loading orders...</h2>;
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <h1>Customer Orders</h1>
        <Link to="/admin">← Admin Dashboard</Link>
      </header>

      <div className="admin-content">
        <h2>All Orders ({orders.length})</h2>

        {orders.length === 0 ? (
          <p>No customer orders found.</p>
        ) : (
          <div className="admin-products">
            {orders.map((order, index) => (
              <div
                className="admin-product-card order-card"
                key={`${order.order_id}-${index}`}
              >
                <div>
                  <h3>Order #{order.order_id}</h3>

                  <p><strong>Customer:</strong> {order.customer_name}</p>
                  <p><strong>Email:</strong> {order.customer_email}</p>
                  <p><strong>Product:</strong> {order.product_name}</p>
                  <p><strong>Quantity:</strong> {order.quantity}</p>
                  <p><strong>Price:</strong> ₹{Number(order.price).toLocaleString("en-IN")}</p>
                  <p><strong>Total:</strong> ₹{Number(order.total_amount).toLocaleString("en-IN")}</p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(order.created_at).toLocaleDateString("en-IN")}
                  </p>

                  <p><strong>Status:</strong> {order.status}</p>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(order.order_id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;