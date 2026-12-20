const express = require("express");
const router = express.Router();

const db = require("../db");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// CHECKOUT API
router.post("/checkout", verifyToken, async (req, res) => {
    const user_id = req.user.id;
    const connection = db.promise();

    try {
        await connection.beginTransaction();

        const [cartItems] = await connection.query(
            `SELECT cart.product_id, cart.quantity,
                    products.name, products.price, products.stock
             FROM cart
             JOIN products ON cart.product_id = products.id
             WHERE cart.user_id = ?
             FOR UPDATE`,
            [user_id]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        let totalAmount = 0;

        for (const item of cartItems) {
            if (item.stock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({
                    message: `Insufficient stock for ${item.name}`
                });
            }

            totalAmount += Number(item.price) * item.quantity;
        }

        const [orderResult] = await connection.query(
            `INSERT INTO orders (user_id, total_amount, status)
             VALUES (?, ?, 'Pending')`,
            [user_id, totalAmount]
        );

        const orderId = orderResult.insertId;

        for (const item of cartItems) {
            await connection.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [orderId, item.product_id, item.quantity, item.price]
            );

            await connection.query(
                `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ?`,
                [item.quantity, item.product_id]
            );
        }

        await connection.query(
            "DELETE FROM cart WHERE user_id = ?",
            [user_id]
        );

        await connection.commit();

        res.status(201).json({
            message: "Order placed successfully!",
            orderId,
            totalAmount,
            status: "Pending"
        });

    } catch (error) {
        await connection.rollback();
        console.error("Checkout Error:", error);

        res.status(500).json({
            message: "Checkout failed"
        });
    }
});

// GET USER ORDER HISTORY
router.get("/my-orders", verifyToken, (req, res) => {
    const user_id = req.user.id;

    const sql = `
        SELECT
            orders.id AS order_id,
            orders.total_amount,
            orders.status,
            orders.created_at,
            order_items.product_id,
            products.name AS product_name,
            order_items.quantity,
            order_items.price
        FROM orders
        JOIN order_items ON orders.id = order_items.order_id
        JOIN products ON order_items.product_id = products.id
        WHERE orders.user_id = ?
        ORDER BY orders.created_at DESC
    `;

    db.query(sql, [user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch order history"
            });
        }

        res.json(result);
    });
});

// ADMIN: VIEW ALL CUSTOMER ORDERS
router.get("/admin/all", verifyToken, verifyAdmin, (req, res) => {

    const sql = `
        SELECT
            orders.id AS order_id,
            orders.total_amount,
            orders.status,
            orders.created_at,
            users.name AS customer_name,
            users.email AS customer_email,
            products.name AS product_name,
            order_items.quantity,
            order_items.price
        FROM orders
        JOIN users ON orders.user_id = users.id
        JOIN order_items ON orders.id = order_items.order_id
        JOIN products ON order_items.product_id = products.id
        ORDER BY orders.created_at DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Failed to fetch customer orders"
            });
        }

        res.json(result);
    });
});

// ADMIN: UPDATE ORDER STATUS
router.put("/admin/update-status/:id", verifyToken, verifyAdmin, (req, res) => {

    const order_id = req.params.id;
    const { status } = req.body;

    const allowedStatuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid order status"
        });
    }

    const sql = `
        UPDATE orders
        SET status = ?
        WHERE id = ?
    `;

    db.query(sql, [status, order_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to update order status"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated successfully!"
        });
    });
});

module.exports = router;