let mongoose = require("mongoose");
let productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      unique: [true, "title khong duoc trung"],
      required: [true, "title khong duoc rong"],
    },
    slug: {
      type: String,
      unique: [true, "slug khong duoc trung"],
      required: [true, "slug khong duoc rong"],
    },
    price: {
      type: Number,
      default: 0,
      min: [0, "gia khong duoc nho hon 0"],
    },
    description: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: ["https://i.imgur.com/ZANVnHE.jpeg"],
    },
    category: {
      type: mongoose.Types.ObjectId,
      ref: "category",
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// ── Hook cũ: xử lý slug trùng ──────────────────────────────────────
productSchema.pre("save", async function () {
  let Product = this.constructor;
  let products = await Product.find({
    slug: new RegExp(this.slug, "i"),
  });
  if (products.length > 0) {
    this.slug = this.slug + "-" + products.length;
  }
});

// ── Hook mới: tự động tạo Inventory sau khi tạo Product ────────────
productSchema.post("save", async function (doc) {
  try {
    const Inventory = require("./inventories");
    const exists = await Inventory.findOne({ product: doc._id });
    if (!exists) {
      await Inventory.create({ product: doc._id });
      console.log("[Inventory] Auto-created for product:", doc._id);
    }
  } catch (err) {
    console.error("[Inventory] Auto-create failed:", err.message);
  }
});

module.exports = new mongoose.model("product", productSchema);
