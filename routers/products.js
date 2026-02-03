const ProductController = require('../controllers/ProductController');
const authentication = require('../middlewares/authentication');
const authorizeProduct = require('../middlewares/authorizeProduct');
const router = require('express').Router();

// router.get('/public', ProductController.findAllPublic);
// router.get('/public/:id', ProductController.findByIdPublic);

router.use(authentication);

router.post('/', ProductController.create);
router.get('/', ProductController.findAll);
router.get('/:id', ProductController.findById);
router.put('/:id', authorizeProduct, ProductController.update);
router.delete('/:id', authorizeProduct, ProductController.delete);

module.exports = router;