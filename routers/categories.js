const CategoryController = require('../controllers/CategoryController');
const authentication = require('../middlewares/authentication');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const router = require('express').Router();

router.get('/', CategoryController.findAll);

router.use(authentication);

router.post('/', authorizeAdmin, CategoryController.create);
router.put('/:id', authorizeAdmin, CategoryController.update);
router.delete('/:id', authorizeAdmin, CategoryController.delete);

module.exports = router;