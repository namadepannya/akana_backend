const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const createError = require('http-errors');

require('./models'); // Setup semua models + relations

// Routes
const authRoutes = require('./routes/auth');
const typeBoxRoutes = require('./routes/type_box');
const layerRoutes = require("./routes/layerRoutes");
const padRoutes = require("./routes/padRoutes");
const partisiPanjangRoutes = require("./routes/partisiPanjangRoutes");
const partisiLebarRoutes = require("./routes/partisiLebarRoutes");
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const costumersRouter = require('./routes/costumers');
const paperSpecRouter = require('./routes/paperSpecs');
const fluteRouter = require('./routes/flutes');
const mastercardRouter = require('./routes/mastercards');
const orderRouter = require('./routes/orders');

const app = express();

// Middleware setup...
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// ✅ Static file serving untuk folder public
app.use(express.static(path.join(__dirname, 'public')));

// ✅ PENTING: Static file serving untuk folder uploads
// Ini memungkinkan akses file via URL: http://localhost:3001/uploads/namafile.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5174','http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Routes
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/auth', authRoutes);
app.use('/typebox', typeBoxRoutes);
app.use('/costumers', costumersRouter);
app.use('/paperspec', paperSpecRouter);
app.use('/flutes', fluteRouter);
app.use('/mastercards', mastercardRouter);
app.use('/orders', orderRouter); 
app.use("/api/layers", layerRoutes);
app.use("/api/pads", padRoutes);
app.use("/api/partisi_panjang", partisiPanjangRoutes);
app.use("/api/partisi_lebar", partisiLebarRoutes);

// Database connection
const sequelize = require('./config/database');
sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected');
    return sequelize.sync();
  })
  .then(() => {
    app.listen(3001, () => console.log('🚀 Server running on port 3001'));
  })
  .catch(err => console.error('❌ DB Error:', err));

// Error handlers
app.use((req, res, next) => next(createError(404)));

app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;