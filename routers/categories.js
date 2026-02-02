const CategoryController = require('../controllers/CategoryController');
const router = require('express').Router();

router.post('/', CategoryController.create);
router.get('/', CategoryController.findAll);
router.put('/:id', CategoryController.update);
router.delete('/:id', CategoryController.delete);

module.exports = router;