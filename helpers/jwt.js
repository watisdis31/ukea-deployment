const jwt = require('jsonwebtoken');
const secretKey = process.env.SECRET_KEY;

const signToken = (payload) => {
    return jwt.sign(payload, secretKey)
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, secretKey);
    } catch (error) {
        throw {
            name: 'Unauthorized',
            statusCode: 401,
            message: 'Invalid token'
        }
    }
}

module.exports = {signToken, verifyToken};