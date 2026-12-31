const express = require("express");
const {
  getAllUserForAdmin,
  getUserDetailsForAdmin,
  getUserAllAddressForAdmin,
  getUserCardsDetailsForAdmin,
  getUserCardsListDetailsForAdmin,
} = require("../../controllers/Admin/User Controller/UsersPannalForAdmin.controller.js");
const { protect, isAdmin } = require("../../middlewares/auth.middleware.js");
const router = express.Router();

router.get("/getAllUserForAdmin", protect, isAdmin, getAllUserForAdmin);
router.get("/getUserDetailsForAdmin/:userId", protect, isAdmin, getUserDetailsForAdmin);
router.get("/getUserAllAddressForAdmin/:userId", protect, isAdmin, getUserAllAddressForAdmin);
router.get(
  "/getUserCardsDetailsForAdmin",
  protect,
  isAdmin,
  getUserCardsDetailsForAdmin,
);
router.get(
  "/getUserCardsListDetailsForAdmin",
  protect,
  isAdmin,
  getUserCardsListDetailsForAdmin,
);

module.exports = router