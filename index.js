const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const http = require("http");

const app = express();
const server = http.createServer(app);
const connectDB = require("./config/db.js");
const { initSocket } = require("./config/socket.js");
const authRoutes = require("./routes/auth.routes.js");
const storeRoutes = require("./routes/store.routes.js");
const electronicsRoutes = require("./routes/electranicsProduct.routes.js");
const productRoutes = require("./routes/product.routes.js");
const category = require("./routes/category.routes.js");
const ownerDashboard = require("./routes/ownerDashboard.routes.js")
const AiGenration = require("./routes/Ai Model/autogenrates.routes.js");
const AiGrock = require("./routes/Ai Model/grokModel.routes.js")
const productFilters = require("./routes/users/filter.routes.js");

const userHomePage = require("./routes/users/userHomePage.routes.js");
const UserShowCategory = require("./routes/users/userCategoryPage.routes.js");
const getParticulerFillter = require("./routes/users/getParticulerFillter.routes.js");
const adresses = require("./routes/users/adressofUser.routes.js");

const AdminFillter = require("./routes/Admin/fillter.routes.js");
const AdminPannalInOwnerDetails = require("./routes/Admin/OwnerPannalForAdmin.routes.js");
const AdminPannalInUsersDetails = require("./routes/Admin/UserPannalForAdmin.routes.js");

const PORT = process.env.PORT || 8000;

const allowedOrigins = [
  "http://localhost:5173",
  "https://nex-basket-frontend.vercel.app",
];
const vercelPreviewPattern =
  /^https:\/\/nex-basket-frontend-[a-z0-9]+-bigbasketnex-1301s-projects\.vercel\.app$/;

const corsOrigin = (origin, callback) => {
  if (
    !origin ||
    allowedOrigins.includes(origin) ||
    vercelPreviewPattern.test(origin)
  ) {
    return callback(null, true);
  }
  callback(new Error("Not allowed by CORS"));
};

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  }),
);
initSocket(server, corsOrigin);
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/electronics", electronicsRoutes);
app.use("/api/product", productRoutes);
app.use("/api/category", category);
app.use("/api/ownerDashboard", ownerDashboard);
app.use("/api/AiGenration", AiGenration);
app.use("/api/AiGrock", AiGrock);

app.use("/api/userHomePage", userHomePage);
app.use("/api/UserShowCategory", UserShowCategory);
app.use("/api/getParticulerFillter", getParticulerFillter);
app.use("/api/productFilters", productFilters);
app.use("/api/adresses", adresses);

app.use("/api/AdminFillter", AdminFillter);
app.use("/api/AdminPannalInOwnerDetails", AdminPannalInOwnerDetails);
app.use("/api/AdminPannalInUsersDetails", AdminPannalInUsersDetails);

const healthRoutes = require("./routes/Server Monitor routes/health.routes.js");

app.use("/api/health", healthRoutes);

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({
      success: false, 
      message: err.message || "Something went wrong.",
    });
  }
  next();
});

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });