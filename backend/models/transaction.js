module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define(
    "Transaction",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.INTEGER, allowNull: false },
      amount: { type: DataTypes.INTEGER, allowNull: false }, // stored in paise
      status: {
        type: DataTypes.ENUM(
          "manual_pending",
          "manual_verified",
          "failed"
        ),
        defaultValue: "manual_pending",
      },
      utr: { type: DataTypes.STRING, allowNull: true },
      notes: { type: DataTypes.JSON, allowNull: true },
      adminVerifiedBy: { type: DataTypes.INTEGER, allowNull: true }, // admin id
    },
    {
      tableName: "transactions",
      timestamps: true,
    }
  );

  Transaction.associate = function (models) {
    if (models.User)
      Transaction.belongsTo(models.User, { foreignKey: "userId" });
  };

  return Transaction;
};
