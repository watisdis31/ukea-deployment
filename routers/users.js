const UserController = require('../controllers/UserController');
const authentication = require('../middlewares/authentication');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const router = require('express').Router();

router.post('/register', authentication, authorizeAdmin, UserController.register);
router.post('/login', UserController.login);

module.exports = router;