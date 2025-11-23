module.exports = (sequelize, DataTypes) => {
  return sequelize.define('PurchasedNumber', {
    userId: DataTypes.INTEGER,
    service: DataTypes.STRING,
    number: DataTypes.STRING,
    price: DataTypes.INTEGER,
    status: DataTypes.STRING,
    otp: DataTypes.STRING,
    purchasedAt: DataTypes.DATE,
  });
};
