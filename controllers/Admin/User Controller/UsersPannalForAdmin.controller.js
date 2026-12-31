const UserModel = require("../../../models/auth_model/user.model.js");
const UserWishListModel = require("../../../models/product_model/common/addToWishlist.model.js");
const productBaseModel = require("../../../models/product_model/common/productBase.model.js");
const ProductIamgeModel = require("../../../models/product_model/common/productImage.model.js");
const AddressModel = require("../../../models/product_model/common/adresses.model.js");
const UserCartItemModel = require("../../../models/product_model/common/addToCart.model.js");

const getAllUserForAdmin = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const filter = { role: "user", isVerified: true };

    const [users, totalUsers] = await Promise.all([
      UserModel.find(filter)
        .select("fullName email mobile role isVerified createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalUsers / limit);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully.",
      users,
      pagination: {
        totalUsers,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

const getUserDetailsForAdmin = async (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res.status(404).json({ success: false, message: "user not found" });
  }

  try {
    const userWishlists = await UserWishListModel.find({ userId: userId })
      .select("productId")
      .lean();

    const productIds = userWishlists.map((w) => w.productId);

    if (productIds.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    const [products, images] = await Promise.all([
      productBaseModel
        .find({ _id: { $in: productIds } })
        .select("title slug pricing inventory status")
        .lean(),
      ProductIamgeModel.find({ productId: { $in: productIds } })
        .select("productId imageUrl -_id")
        .lean(),
    ]);

    const imagesByProduct = {};
    for (const img of images) {
      const key = img.productId.toString();
      (imagesByProduct[key] ||= []).push(img.imageUrl);
    }

    const result = products.map((p) => ({
      ...p,
      images: imagesByProduct[p._id.toString()] || [],
    }));

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong" });
  }
};

const getUserAllAddressForAdmin = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: "User ID is required.",
    });
  }

  try {
    const userAddresses = await AddressModel.find({ userId }).lean();

    if (userAddresses.length === 0) {
      return res.status(200).json({
        success: true,
        message: "User Address Not Found.",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "User addresses fetched successfully.",
      data: userAddresses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};

const getUserCardsDetailsForAdmin = async (req, res) => {
  try {
    const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const year = nowIST.getUTCFullYear();
    const currentMonth = nowIST.getUTCMonth() + 1;

    const [totalUsers, result] = await Promise.all([
      UserModel.countDocuments({ role: "user" }),
      UserModel.aggregate([
        {
          $match: {
            role: "user",
            createdAt: { $gte: new Date(`${year}-01-01T00:00:00+05:30`) },
          },
        },
        {
          $group: {
            _id: { $month: { date: "$createdAt", timezone: "Asia/Kolkata" } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // 4. January se current month tak, khali month = 0
    const chart = Array.from(
      { length: currentMonth },
      (_, i) => result.find((r) => r._id === i + 1)?.count || 0,
    );

    // 5. Response
    return res.status(200).json({ success: true, data: { totalUsers, chart } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const getUserCardsListDetailsForAdmin = async (req, res) => {
  try {
    const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const year = nowIST.getUTCFullYear();
    const currentMonth = nowIST.getUTCMonth() + 1;
    const startOfYear = new Date(`${year}-01-01T00:00:00+05:30`);

    // Helper Growth Char for Any Model :
    const getMonthlyChart = async (Model) => {
      const result = await Model.aggregate([
        { $match: { createdAt: { $gte: startOfYear } } },
        {
          $group: {
            _id: {
              $month: { date: "$createdAt", timezone: "Asia/Kolkata" },
            },
            count: { $sum: 1 },
          },
        },
      ]);

      return Array.from(
        { length: currentMonth },
        (_, i) => result.find((item) => item._id === i + 1)?.count || 0,
      );
    };

    const [wishlistCount, wishlistGrowingChart, cartCount, cartGrowingChart] =
      await Promise.all([
        UserWishListModel.countDocuments(),
        getMonthlyChart(UserWishListModel),
        UserCartItemModel.countDocuments(),
        getMonthlyChart(UserCartItemModel),
      ]);

    return res.status(200).json({
      success: true,
      message: "Data found successfully",
      wishlistCount,
      wishlistGrowingChart,
      cartCount,
      cartGrowingChart,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getAllUserForAdmin,
  getUserDetailsForAdmin,
  getUserAllAddressForAdmin,
  getUserCardsDetailsForAdmin,
  getUserCardsListDetailsForAdmin,
};
