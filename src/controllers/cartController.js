import Cart from "../models/Cart.js";
import Menu from "../models/Menu.js";

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const { menuItemId, quantity } = req.body;
    const userId = req.user._id;

    const menuItem = await Menu.findById(menuItemId);
    if (!menuItem) return res.status(404).json({ msg: "Menu item not found" });

    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    const existingItem = cart.items.find((i) => i.menuItem.toString() === menuItemId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ menuItem: menuItemId, quantity });
    }

    await cart.save();
    res.json({ msg: "Item added to cart", cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get user cart
export const getCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.menuItem");
  if (!cart) return res.json({ msg: "Cart is empty" });
  res.json(cart);
};

// Remove item
export const removeFromCart = async (req, res) => {
  const { menuItemId } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ msg: "Cart not found" });

  cart.items = cart.items.filter((i) => i.menuItem.toString() !== menuItemId);
  await cart.save();

  res.json({ msg: "Item removed", cart });
};

// Clear cart
export const clearCart = async (req, res) => {
  await Cart.findOneAndDelete({ user: req.user._id });
  res.json({ msg: "Cart cleared" });
};
