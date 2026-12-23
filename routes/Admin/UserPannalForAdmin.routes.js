const express = require("express");
const {
  getAllUserForAdmin,
  getUserDetailsForAdmin,
  getUserAllAddressForAdmin,
  getUserCardsDetailsForAdmin,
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

module.exports = router