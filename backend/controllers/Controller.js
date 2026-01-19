const User = require("../models/UserModel");
const Seller = require("../models/SellerModel");
const Medicine = require("../models/MedicineModel");
const Order = require("../models/OrderModel");
const asyncHandler = require("express-async-handler");

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find();
  res.status(200).json({ message: users, length1: users.length });
});

const getSellers = asyncHandler(async (req, res) => {
  const sellers = await Seller.find();
  res.status(200).json({ message: sellers, length2: sellers.length });
});

const postSellers = asyncHandler(async (req, res) => {
  console.log("[POST] /sellers body:", req.body);
  if (!req.is('application/json')) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    return res.status(400).json({ error: "All the fields are mandatory" });
  }
  const seller = await Seller.create({ name, email, phone });
  res.status(201).json({ message: seller });
});

const putSellers = asyncHandler(async (req, res) => {
  console.log("[PUT] /sellers/:id body:", req.body);
  if (!req.is('application/json')) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const seller = await Seller.findById(req.params.id);
  if (!seller) {
    return res.status(404).json({ error: `No seller found with id ${req.params.id}` });
  }
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    return res.status(400).json({ error: "All the fields are mandatory" });
  }
  const updatedSeller = await Seller.findByIdAndUpdate(
    req.params.id,
    { name, email, phone },
    { new: true }
  );
  res.status(200).json({ message: updatedSeller });
});

const deleteSellers = asyncHandler(async (req, res) => {
  console.log("[DELETE] /sellers/:id params:", req.params);
  const seller = await Seller.findById(req.params.id);
  if (!seller) {
    return res.status(404).json({ error: `No seller found with id ${req.params.id}` });
  }
  await seller.deleteOne();
  res.status(200).json({ message: { id: req.params.id } });
});

const getMedicines = asyncHandler(async (req, res) => {
  const medicines = await Medicine.find();
  res.status(200).json({ message: medicines, length3: medicines.length });
});

const postMedicines = asyncHandler(async (req, res) => {
  console.log("[POST] /medicines body:", req.body);
  if (!req.is('application/json')) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const { name, count, price, description } = req.body;
  if (!name || count === undefined || price === undefined) {
    return res.status(400).json({ error: "Name, count, and price are mandatory" });
  }
  const medicine = await Medicine.create({ name, count, price, description });
  res.status(201).json({ message: medicine });
});

const putMedicines = asyncHandler(async (req, res) => {
  console.log("[PUT] /medicines/:id body:", req.body);
  if (!req.is('application/json')) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) {
    return res.status(404).json({ error: `No medicine found with id ${req.params.id}` });
  }
  const { name, count, price, description } = req.body;
  if (!name || count === undefined || price === undefined) {
    return res.status(400).json({ error: "Name, count, and price are mandatory" });
  }
  const updatedMedicine = await Medicine.findByIdAndUpdate(
    req.params.id,
    { name, count, price, description },
    { new: true }
  );
  res.status(200).json({ message: updatedMedicine });
});

const deleteMedicines = asyncHandler(async (req, res) => {
  console.log("[DELETE] /medicines/:id params:", req.params);
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) {
    return res.status(404).json({ error: `No medicine found with id ${req.params.id}` });
  }
  await medicine.deleteOne();
  res.status(200).json({ message: { id: req.params.id } });
});

const getOut = asyncHandler(async (req, res) => {
  try {
    const lowStockCount = await Medicine.countDocuments({
      count: { $lte: 5 },
    });
    res.status(200).json({
      success: true,
      lowStockCount,
      message: `There are ${lowStockCount} medicines with stock less than or equal to 5.`,
    });
  } catch (error) {
    console.error("Error fetching low-stock medicines:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching low-stock medicines",
    });
  }
});

const getOrders = asyncHandler(async (req, res) => {
  try {
    const orders = await Order.find();
    const totalOrders = orders.length;
    res.status(200).json({
      success: true,
      totalOrders,
      orders,
      message: `Total number of orders: ${totalOrders}`,
    });
  } catch (error) {
    console.error("Error fetching total orders:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching total number of orders",
    });
  }
});

const getLatest = asyncHandler(async (req, res) => {
  try {
    const latestUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5);
    res.status(200).json({ success: true, latestUsers, message: "success" });
  } catch (err) {
    console.error("Error fetching latest users:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const getRevenue = asyncHandler(async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);
    const totalRevenue = result.length > 0 ? result[0].totalRevenue : 0;
    res.status(200).json({
      success: true,
      totalRevenue,
    });
  } catch (error) {
    console.error("Error calculating revenue:", error);
    res.status(500).json({
      success: false,
      message: "Server error while calculating revenue",
    });
  }
});

const getMonthlyRevenue = asyncHandler(async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          value: { $sum: "$totalAmount" },
        },
      },
      {
        $sort: { "_id": 1 },
      },
    ]);

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyRevenue = months.map((label, index) => {
      const monthData = result.find((r) => r._id === index + 1);
      return {
        label,
        value: monthData ? monthData.value : 0,
      };
    });

    res.status(200).json({
      success: true,
      monthlyRevenue,
    });
  } catch (error) {
    console.error("Error fetching monthly revenue:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching monthly revenue",
    });
  }
});

const putUsers = asyncHandler(async (req, res) => {
  console.log("[PUT] /users/:id body:", req.body);
  if (!req.is('application/json')) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: `No user found with id ${req.params.id}` });
  }
  const { username, email, password } = req.body;
  if (!username || !email) {
    return res.status(400).json({ error: "Username and email are mandatory" });
  }
  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    { username, email, password: password || user.password },
    { new: true }
  );
  res.status(200).json({ message: updatedUser });
});

const postUsers = asyncHandler(async (req, res) => {
  console.log("[POST] /users body:", req.body);
  if (!req.is('application/json')) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: "All the fields are mandatory" });
  }
  const user = await User.create({
    username,
    email,
    password,
  });
  res.status(201).json({ message: user });
});

const deleteUsers = asyncHandler(async (req, res) => {
  console.log("[DELETE] /users/:id params:", req.params);
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: `No user found with id ${req.params.id}` });
  }
  await user.deleteOne();
  res.status(200).json({ message: { id: req.params.id } });
});

module.exports = {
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
  getOut,
  getRevenue,
  getOrders,
  getLatest,
  getMonthlyRevenue,
};