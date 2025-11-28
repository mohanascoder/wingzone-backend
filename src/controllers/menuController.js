import Menu from "../models/Menu.js";

// CREATE
export const createMenuItem = async (req, res) => {
  try {
    const { name, description, category, price } = req.body;

    const imageUrl = req.file ? `/public/uploads/menu/${req.file.filename}` : "";

    if (!name || !price || !category)
      return res
        .status(400)
        .json({ msg: "Name, price, and category are required" });

    const menuItem = await Menu.create({
      name,
      description,
      category,
      price,
      imageUrl,
      createdBy: req.user?._id,
    });

    res.status(201).json({ msg: "Menu item created", menuItem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// READ ALL with pagination + filtering
export const getAllMenuItems = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      minPrice,
      maxPrice,
      available,
      search,
    } = req.query;

    const query = {};

    if (category) query.category = category;
    if (available) query.isAvailable = available === "true";
    if (minPrice || maxPrice)
      query.price = {
        ...(minPrice && { $gte: Number(minPrice) }),
        ...(maxPrice && { $lte: Number(maxPrice) }),
      };
    if (search) query.name = { $regex: search, $options: "i" }; // case-insensitive search

    const skip = (Number(page) - 1) * Number(limit);

    const [items, total] = await Promise.all([
      Menu.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Menu.countDocuments(query),
    ]);

    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      menu: items,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// READ ONE
export const getMenuItem = async (req, res) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (!item) return res.status(404).json({ msg: "Menu item not found" });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// UPDATE
export const updateMenuItem = async (req, res) => {
  try {
    const item = await Menu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!item) return res.status(404).json({ msg: "Menu item not found" });
    res.json({ msg: "Menu item updated", item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// DELETE
export const deleteMenuItem = async (req, res) => {
  try {
    const item = await Menu.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ msg: "Menu item not found" });
    res.json({ msg: "Menu item deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};
