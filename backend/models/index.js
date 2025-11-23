const { Sequelize, DataTypes } = require("sequelize");
require("dotenv").config();

// ✅ Initialize Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || "mysql",
    logging: false,
  }
);

// ✅ Import all models
const UserModel = require("./user");
const TransactionModel = require("./transaction");
const PurchasedNumberModel = require("./purchasedNumber");

// ✅ Initialize models
const User = UserModel.User || UserModel(sequelize, DataTypes);
const Transaction = TransactionModel(sequelize, DataTypes);
const PurchasedNumber = PurchasedNumberModel
  ? PurchasedNumberModel(sequelize, DataTypes)
  : null;

// ✅ Define relationships
User.hasMany(Transaction, { foreignKey: "userId" });
Transaction.belongsTo(User, { foreignKey: "userId" });

// If PurchasedNumber exists, link it to User too
if (PurchasedNumber) {
  User.hasMany(PurchasedNumber, { foreignKey: "userId" });
  PurchasedNumber.belongsTo(User, { foreignKey: "userId" });
}

// ✅ Export everything cleanly
module.exports = { sequelize, Sequelize, User, Transaction, PurchasedNumber };
