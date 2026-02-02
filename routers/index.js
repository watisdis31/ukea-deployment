const router = require('express').Router();
const usersRouter = require('./users');
const categoriesRouter = require('./categories');
const productsRouters = require('./products');

router.get('/', (req, res) => {
    res.redirect('/products')
});
router.use('/users', usersRouter);
router.use('/categories', categoriesRouter);
router.use('/products', productsRouters);

module.exports = router;