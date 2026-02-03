const { verifyToken } = require("../helpers/jwt");
const {User} = require('../models');

async function authentication (req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            throw {name: 'Unauthorized', statusCode: 401, message: 'Authorization headers not found'};
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw {name: 'Unauthorized', statusCode: 401, message: 'Token not found'}
        }

        const decodedToken = verifyToken(token);
        if (!decodedToken) {
            throw {name: 'Unauthorized', statusCode: 401, message: 'Unable to verify token'}
        }

        const user = await User.findOne({
            where: {
                id: decodedToken.id,
                email: decodedToken.email
            }
        })
        
        if (!user) {
            throw {name: 'Unauthorized', statusCode: 401, message: 'User not found'}
        }

        req.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };
        next();
    } catch (error) {
        next(error);
    }
}

module.exports = authentication;