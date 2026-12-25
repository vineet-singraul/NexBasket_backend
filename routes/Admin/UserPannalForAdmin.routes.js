const express = require("express");
const {
  getAllUserForAdmin,
  getUserDetailsForAdmin,
  getUserAllAddressForAdmin,
  getUserCardsDetailsForAdmin,
  getUserCardsListDetailsForAdmin,
} = require("../../controllers/Admin/User Controller/UsersPannalForAdmin.controller.js");
const { protect } = require("../../middlewares/auth.middleware.js");
const router = express.Router();

router.get("/getAllUserForAdmin", getAllUserForAdmin);
router.get("/getUserDetailsForAdmin/:userId", getUserDetailsForAdmin);
router.get("/getUserAllAddressForAdmin/:userId", getUserAllAddressForAdmin);
router.get(
  "/getUserCardsDetailsForAdmin",
  protect,
  getUserCardsDetailsForAdmin,
);
router.get(
  "/getUserCardsListDetailsForAdmin",
  protect,
  getUserCardsListDetailsForAdmin,
);

module.exports = router