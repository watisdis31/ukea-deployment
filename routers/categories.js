const CategoryController = require('../controllers/CategoryController');
const authentication = require('../middlewares/authentication');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const router = require('express').Router();

router.use(authentication);
router.get('/', CategoryController.findAll);
router.post('/', authorizeAdmin, CategoryController.create);
router.put('/:id', authorizeAdmin, CategoryController.update);
router.delete('/:id', authorizeAdmin, CategoryController.delete);

module.exports = router;