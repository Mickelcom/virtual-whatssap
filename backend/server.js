require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// ✅ Import main sequelize instance
const { sequelize } = require('./models');

// ✅ Import routes
const authRoutes = require('./routes/auth');
const nonvoipRoutes = require('./routes/nonvoip');
const paymentRoutes = require('./routes/payment');
const userRoutes = require('./routes/user');
const historyRoutes = require("./routes/history");

const app = express();

// ✅ Middlewares
app.use(cors());
app.use(bodyParser.json());

// ✅ Routes registration
app.use('/api', authRoutes);
app.use('/api', nonvoipRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/user', userRoutes);
app.use("/api/history", historyRoutes);

// ✅ Default route
app.get('/', (req, res) => {
  res.send('✅ Server started and running successfully.');
});

const PORT = process.env.PORT || 5001;

// ✅ Sync database before starting server
sequelize
  .sync({ alter: true }) 
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error syncing database:', err);
    process.exit(1);
  });
