const {Product, User, Category} = require('../models');

class ProductController {
    static async create(req, res, next) {
        try {
            const {name, description, price, stock, imgUrl, CategoryId} = req.body;

            const product = await Product.create({name, description, price, stock, imgUrl, CategoryId, UserId: req.user.id});
            console.log(product)

            res.status(201).json({message: `Created new product: ${product.name}`, product});
        } catch (error) {
            next(error);
        }
    }

    static async findAll(req, res, next) {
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
            next(error);
        }
    }

    static async update(req, res, next) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id)

            if (!product) {
                throw {
                    name: 'Not Found',
                    statusCode: 404,
                    message: 'Data not found'
                };
            };

            const {name, description, price, stock, imgUrl, CategoryId, UserId} = req.body;

            await product.update({name, description, price, stock, imgUrl, CategoryId, UserId});

            res.status(200).json({message: 'Product updated', data: product});
        } catch (error) {
            next(error);
        }
    }

    static async delete(req, res, next) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id)

            if (!product) {
                throw {
                    name: 'Not Found',
                    statusCode: 404,
                    message: 'Data not found'
                };
            };

            await product.destroy();

            res.status(200).json({
                message: 'Succeed delete product',
                data: product
            });
        } catch (error) {
            next(error);
        }
    }

    static async findById(req, res, next) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id)

            if (!product) {
                throw {
                    name: 'Not Found',
                    statusCode: 404,
                    message: 'Data not found'
                };
            };

            res.status(200).json({
                message: 'Succeed reading product',
                data: product
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ProductController;