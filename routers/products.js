const ProductController = require('../controllers/ProductController');
const router = require('express').Router();

router.post('/', ProductController.create);
router.get('/', ProductController.findAll);
router.get('/:id', ProductController.findById);
router.put('/:id', ProductController.update);
router.delete('/:id', ProductController.delete);

module.exports = router;