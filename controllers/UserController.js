const { comparePassword } = require('../helpers/bcrypt');
const { signToken } = require('../helpers/jwt');
const {User} = require('../models');

class UserController {
    static async register(req, res) {
        try {
            const {username, email, password} = req.body;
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
            let status = 500;
            let message = 'Internal server error';

            if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
                status = 400;
                message = error.errors[0].message;
            };

            if (error.name === 'SequelizeDatabaseError') {
                status = 400;
                message = 'Invalid input';
            };

            res.status(status).json({message});
        }
    }

    static async login(req, res) {
        try {
            const {email, password} = req.body;

            if (!email || !password) throw {name: 'BadRequest'};

            const user = await User.findOne({
                where: {
                    email
                }
            });

            if (!user) throw {name: 'LoginError'};

            if (!comparePassword(password, user.password)) throw {name: 'LoginError'};

            const payload = {
                id: user.id,
                email: user.email
            };

            const access_token = signToken(payload);

            res.status(200).json({
                access_token
            })
        } catch (error) {
            let status = 500;
            let message = 'Internal server error';

            if (error.name === 'BadRequest') {
                status = 400;
                message = 'Invalid input';
            };

            if (error.name === 'LoginError') {
                status = 401;
                message = 'Invalid email/password';
            };

            res.status(status).json({message});
        }
    }
}

module.exports = UserController;