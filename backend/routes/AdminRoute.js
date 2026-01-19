const express = require("express");
const {
  // Users
  getUsers,
  postUsers,
  putUsers,
  deleteUsers,
  // Sellers
  getSellers,
  postSellers,
  putSellers,
  deleteSellers,
  // Medicines
  getMedicines,
  postMedicines,
  putMedicines,
  deleteMedicines,
  // Others
  getRevenue,
  getOut,
  getOrders,
  getLatest,
  getMonthlyRevenue,
} = require("../controllers/Controller");
const router = express.Router();

// Users
router.route("/users").get(getUsers).post(postUsers);
router.route("/users/:id").put(putUsers).delete(deleteUsers);
router.route("/user").get(getLatest);

// Sellers
router.route("/sellers").get(getSellers).post(postSellers);
router.route("/sellers/:id").put(putSellers).delete(deleteSellers);

// Medicines
router.route("/medicines").get(getMedicines).post(postMedicines);
router.route("/medicines/:id").put(putMedicines).delete(deleteMedicines);

// Other analytics
router.route("/medicines-lowstock").get(getOut);
router.route("/orders").get(getOrders);
router.route("/revenue").get(getRevenue);
router.route("/monthly-revenue").get(getMonthlyRevenue);

module.exports = router;