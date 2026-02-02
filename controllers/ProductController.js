const {Product, User, Category} = require('../models');

class ProductController {
    static async create(req, res) {
        try {
            const {name, description, price, stock, imgUrl, CategoryId, UserId} = req.body;

            const product = await Product.create({name, description, price, stock, imgUrl, CategoryId, UserId});

            res.status(201).json({message: `Created new product: ${product.name}`, product});
        } catch (error) {
            let message = 'Internal server error';
            let status = 500;

            if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
                status = 400;
                message = error.errors[0].message;
            }

            if (error.name === 'SequelizeDatabaseError') {
                status = 400;
                message = 'Invalid input'
            }

            res.status(status).json({
                message
            });
        }
    }

    static async findAll(req, res) {
        try {
            const product = await Product.findAll({
                include: [
                    {
                        model: User,
                        attributes: {exclude: ['password']}
                    },
                Category
            ]
            });
            res.status(200).json({message: 'Succeed reading products', product});
        } catch (error) {
            let message = 'Internal server error';
            let status = 500;

            res.status(status).json({
                message
            });
        }
    }

    static async update(req, res) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id)

            if (!product) throw {name: 'NotFound'};

            const {name, description, price, stock, imgUrl, CategoryId, UserId} = req.body;

            await product.update({name, description, price, stock, imgUrl, CategoryId, UserId});

            res.status(200).json({message: 'Product updated', data: product});
        } catch (error) {
            let message = 'Internal server error';
            let status = 500;

            if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
                status = 400;
                message = error.errors[0].message;
            }

            if (error.name === 'SequelizeDatabaseError') {
                status = 400;
                message = 'Invalid input'
            }

            if (error.name === 'NotFound') {
                status = 404;
                message = 'Data not found';
            }

            res.status(status).json({
                message
            });
        }
    }

    static async delete(req, res) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id)

            if (!product) throw {name: 'NotFound'};

            await product.destroy();

            res.status(200).json({
                message: 'Succeed delete product',
                data: product
            });
        } catch (error) {
            let message = 'Internal server error';
            let status = 500;

            if (error.name === 'NotFound') {
                status = 404;
                message = 'Data not found';
            }

            res.status(status).json({
                message
            });
        }
    }

    static async findById(req, res) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id)

            if (!product) throw {name: 'NotFound'};

            res.status(200).json({
                message: 'Succeed reading product',
                data: product
            });
        } catch (error) {
            let message = 'Internal server error';
            let status = 500;

            if (error.name === 'NotFound') {
                status = 404;
                message = 'Data not found';
            }

            res.status(status).json({
                message
            });
        }
    }
}

module.exports = ProductController;