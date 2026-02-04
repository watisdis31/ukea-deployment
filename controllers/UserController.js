const { comparePassword } = require('../helpers/bcrypt');
const { signToken } = require('../helpers/jwt');
const {User} = require('../models');

class UserController {
    static async register(req, res, next) {
        try {
            const {username, email, password} = req.body;
            if (!username || !email || !password) {
                throw {
                    name: 'Bad Request',
                    statusCode: 400,
                    message: 'Username, email, and password are required'
                };
            };
            const user = await User.create({username, email, password});

            res.status(201).json({
                message: `Created new user: ${user.username}`,
                user : {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            next(error);
        }
    }

    static async login(req, res, next) {
        try {
            const {email, password} = req.body;

            if (!email || !password) {
                throw {
                    name: 'Bad Request',
                    statusCode: 400,
                    message: 'Email and password are required'
                };
            };

            const user = await User.findOne({
                where: {
                    email
                }
            });

            if (!user) {
                throw {
                    name: 'Login Error',
                    statusCode: 401,
                    message: 'User not found'
                };
            };

            if (!comparePassword(password, user.password)) {
                throw {
                    name: 'Bad Request',
                    statusCode: 401,
                    message: 'Invalid email/password'
                };
            };

            const payload = {
                id: user.id,
                email: user.email,
                role: user.role
            };

            const access_token = signToken(payload);

            res.status(200).json({
                access_token
            })
        } catch (error) {
            next(error);
        }
    }
}

module.exports = UserController;