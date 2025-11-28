import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Menu from "../models/Menu.js";

// Place order (from cart)
export const placeOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ user: userId }).populate("items.menuItem");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ msg: "Cart is empty" });
    }

    const orderItems = cart.items.map((i) => ({
      menuItem: i.menuItem._id,
      name: i.menuItem.name,
      price: i.menuItem.price,
      quantity: i.quantity,
    }));

    const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      user: userId,
      items: orderItems,
      totalAmount,
    });

    await Cart.findOneAndDelete({ user: userId });

    res.status(201).json({ msg: "Order placed successfully", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get user orders
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

// Admin: get all orders
export const getAllOrders = async (req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
  res.json(orders);
};

// Admin: update order status
export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
  res.json({ msg: "Order updated", order });
};
