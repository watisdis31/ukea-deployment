const ProductController = require('../controllers/ProductController');
const authentication = require('../middlewares/authentication');
const authorizeProduct = require('../middlewares/authorizeProduct');
const upload = require('../middlewares/multer');
const router = require('express').Router();

router.get('/public', ProductController.findAllPub);
router.get('/:id/public', ProductController.findByIdPub);

router.use(authentication);

router.post('/', ProductController.create);
router.get('/', ProductController.findAll);
router.get('/:id', ProductController.findById);
router.put('/:id', authorizeProduct, ProductController.update);
router.delete('/:id', authorizeProduct, ProductController.delete);
router.patch('/:id/upload', authorizeProduct, upload.single('imgUrl'), ProductController.uploadImg);

module.exports = router;