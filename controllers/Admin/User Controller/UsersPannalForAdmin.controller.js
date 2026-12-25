const UserModel = require("../../../models/auth_model/user.model.js");
const UserWishListModel = require("../../../models/product_model/common/addToWishlist.model.js");
const productBaseModel = require("../../../models/product_model/common/productBase.model.js");
const ProductIamgeModel = require("../../../models/product_model/common/productImage.model.js");
const AddressModel = require("../../../models/product_model/common/adresses.model.js");
const UserCartItemModel = require("../../../models/product_model/common/addToCart.model.js");

const getAllUserForAdmin = async (req, res) => {
  try {
    // Default value zaroor do, warna NaN aayega
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { role: "user", isVerified: true };

    const [users, totalUsers] = await Promise.all([
      UserModel.find(filter)
        .select("-password") // password hata diya
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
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
    // 1. Sirf productId chahiye, baaki fields mat lao
    const userWishlists = await UserWishListModel.find({ userId: userId })
      .select("productId")
      .lean();

    // map only product Id ?
    const productIds = userWishlists.map((w) => w.productId);

    // 2. Products aur images ek saath, parallel mein (sirf 2 queries)
    console.time("queries");
    const [products, images] = await Promise.all([
      productBaseModel.find({ _id: { $in: productIds } }).lean(),
      ProductIamgeModel.find({ productId: { $in: productIds } })
        .select("productId imageUrl -_id")
        .lean(),
    ]);

    // 3. Images ko productId ke hisaab se group karo (memory mein, fast)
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
    const userAddresses = await AddressModel.find({ userId });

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
    // 1. Admin check (id token se, params se nahi)
    const isAdmin = await UserModel.exists({ _id: req.user.id, role: "admin" });
    if (!isAdmin) {
      return res
        .status(403)
        .json({ success: false, message: "Aap admin nahi ho" });
    }

    // 2. India time ke hisaab se current year aur month
    const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const year = nowIST.getUTCFullYear();
    const currentMonth = nowIST.getUTCMonth() + 1;

    // 3. Dono query ek saath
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
    const isAdmin = await UserModel.exists({
      _id: req.user.id,
      role: "admin",
    });
    if (!isAdmin) {
      return res
        .status(403)
        .json({ success: false, message: "Please Loggin As Admin." });
    }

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
