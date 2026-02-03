const {User} = require('../models');

async function authorizeAdmin (req, res, next) {
    const foundUser = await User.findOne({
        where: {
            id: req.user.id,
            email: req.user.email,
            role: req.user.role
        }
    })
    if (!foundUser) {
        throw {
            name: 'Forbidden',
            statusCode: 403,
            message: 'Forbidden'
        }
    }
    if (foundUser.role !== 'Admin') {
        throw {
            name: 'Forbidden',
            statusCode: 403,
            message: 'Forbidden'
        }
    }
    next();
}

module.exports = authorizeAdmin;