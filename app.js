var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const sequelize = require('./config/database');
const authRoutes = require('./routes/auth');
const typeBoxRoutes = require('./routes/type_box');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var costumersRouter = require('./routes/costumers');
var paperSpecRouter = require('./routes/paperSpecs');
var fluteRouter = require('./routes/flutes');
var mastercardRouter = require('./routes/mastercards');
var cors = require('cors');


var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors({
  origin: ['http://localhost:5174','http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/auth', authRoutes);
app.use('/typebox', typeBoxRoutes);
app.use('/costumers', costumersRouter);
app.use('/paperspec', paperSpecRouter);
app.use('/flutes', fluteRouter);
app.use('/mastercards', mastercardRouter);

sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected');
    return sequelize.sync(); // kalau mau auto-create tabel
  })
  .then(() => {
    app.listen(3001, () => console.log('🚀 Server running on port 3001'));
  })
  .catch(err => console.error('❌ DB Error:', err));
// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});



module.exports = app;
