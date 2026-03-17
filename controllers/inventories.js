const Inventory = require("../schemas/inventories");

// GET ALL inventories (joined with product)
const getAll = async (req, res) => {
  try {
    const inventories = await Inventory.find().populate("product");
    res.json({ success: true, data: inventories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET inventory by ID (joined with product)
const getById = async (req, res) => {
  try {
    const inventory = await Inventory.findById(req.params.id).populate(
      "product",
    );
    if (!inventory)
      return res
        .status(404)
        .json({ success: false, message: "Inventory not found" });
    res.json({ success: true, data: inventory });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /add-stock  { product, quantity }
const addStock = async (req, res) => {
  try {
    const { product, quantity } = req.body;
    if (!product || !quantity || quantity <= 0)
      return res
        .status(400)
        .json({ success: false, message: "product and quantity > 0 required" });

    const inventory = await Inventory.findOneAndUpdate(
      { product },
      { $inc: { stock: quantity } },
      { new: true, runValidators: true },
    ).populate("product");

    if (!inventory)
      return res
        .status(404)
        .json({
          success: false,
          message: "Inventory not found for this product",
        });

    res.json({
      success: true,
      message: `Added ${quantity} to stock`,
      data: inventory,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /remove-stock  { product, quantity }
const removeStock = async (req, res) => {
  try {
    const { product, quantity } = req.body;
    if (!product || !quantity || quantity <= 0)
      return res
        .status(400)
        .json({ success: false, message: "product and quantity > 0 required" });

    const inventory = await Inventory.findOne({ product });
    if (!inventory)
      return res
        .status(404)
        .json({
          success: false,
          message: "Inventory not found for this product",
        });

    if (inventory.stock < quantity)
      return res
        .status(400)
        .json({
          success: false,
          message: `Not enough stock. Available: ${inventory.stock}`,
        });

    inventory.stock -= quantity;
    await inventory.save();
    await inventory.populate("product");

    res.json({
      success: true,
      message: `Removed ${quantity} from stock`,
      data: inventory,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /reservation  { product, quantity }  → stock ↓, reserved ↑
const reservation = async (req, res) => {
  try {
    const { product, quantity } = req.body;
    if (!product || !quantity || quantity <= 0)
      return res
        .status(400)
        .json({ success: false, message: "product and quantity > 0 required" });

    const inventory = await Inventory.findOne({ product });
    if (!inventory)
      return res
        .status(404)
        .json({
          success: false,
          message: "Inventory not found for this product",
        });

    if (inventory.stock < quantity)
      return res
        .status(400)
        .json({
          success: false,
          message: `Not enough stock to reserve. Available: ${inventory.stock}`,
        });

    inventory.stock -= quantity;
    inventory.reserved += quantity;
    await inventory.save();
    await inventory.populate("product");

    res.json({
      success: true,
      message: `Reserved ${quantity} units`,
      data: inventory,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /sold  { product, quantity }  → reserved ↓, soldCount ↑
const sold = async (req, res) => {
  try {
    const { product, quantity } = req.body;
    if (!product || !quantity || quantity <= 0)
      return res
        .status(400)
        .json({ success: false, message: "product and quantity > 0 required" });

    const inventory = await Inventory.findOne({ product });
    if (!inventory)
      return res
        .status(404)
        .json({
          success: false,
          message: "Inventory not found for this product",
        });

    if (inventory.reserved < quantity)
      return res.status(400).json({
        success: false,
        message: `Not enough reserved stock to mark as sold. Reserved: ${inventory.reserved}`,
      });

    inventory.reserved -= quantity;
    inventory.soldCount += quantity;
    await inventory.save();
    await inventory.populate("product");

    res.json({
      success: true,
      message: `Marked ${quantity} units as sold`,
      data: inventory,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getById, addStock, removeStock, reservation, sold };
