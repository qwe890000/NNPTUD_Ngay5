const express = require("express");
const router = express.Router();
const {
  getAll,
  getById,
  addStock,
  removeStock,
  reservation,
  sold,
} = require("../controllers/inventories");

// GET
router.get("/", getAll);
router.get("/:id", getById);

// POST
router.post("/add-stock", addStock);
router.post("/remove-stock", removeStock);
router.post("/reservation", reservation);
router.post("/sold", sold);

module.exports = router;
