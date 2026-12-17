const mongoose = require("mongoose");
const AddToCartModel = require("../models/product_model/common/addToCart.model.js");
const AddToWishListModel = require("../models/product_model/common/addToWishlist.model.js");

const indexes = [
  { model: AddToCartModel, expireAfterSeconds: 60 * 60 * 24 * 15 },
  { model: AddToWishListModel, expireAfterSeconds: 60 * 60 * 24 * 15 },
];

const ensureTtlIndex = async (model, expireAfterSeconds) => {
  const collectionExists = await mongoose.connection.db
    .listCollections({ name: model.collection.name }, { nameOnly: true })
    .hasNext();

  if (!collectionExists) {
    await model.createCollection();
  }

  const currentIndexes = await model.collection.indexes();
  const createdAtIndex = currentIndexes.find(
    (index) =>
      index.key.createdAt === 1 &&
      Object.keys(index.key).length === 1,
  );

  if (!createdAtIndex) {
    await model.collection.createIndex(
      { createdAt: 1 },
      { expireAfterSeconds },
    );
    return;
  }

  if (createdAtIndex.expireAfterSeconds !== expireAfterSeconds) {
    await mongoose.connection.db.command({
      collMod: model.collection.name,
      index: {
        keyPattern: { createdAt: 1 },
        expireAfterSeconds,
      },
    });
  }
};

const configureCartWishlistTtlIndexes = async () => {
  for (const { model, expireAfterSeconds } of indexes) {
    await ensureTtlIndex(model, expireAfterSeconds);
  }
};

module.exports = { configureCartWishlistTtlIndexes };
