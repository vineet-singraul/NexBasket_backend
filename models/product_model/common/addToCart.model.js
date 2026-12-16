const mongoose = require("mongoose");

const AddToCartShema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductBase",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    quantity: {
      type: Number,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

AddToCartShema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 15 },
);

AddToCartShema.index({ userId: 1, productId: 1 }, { unique: true });

const AddToCart = mongoose.model("AddToCart", AddToCartShema);

module.exports = AddToCart;
