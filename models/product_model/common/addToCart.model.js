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

AddToCartShema.index({ userId: 1, productId: 1 }, { unique: true });
AddToCartShema.index({ userId: 1, createdAt: -1 });

const AddToCart = mongoose.model("AddToCart", AddToCartShema);

module.exports = AddToCart;
