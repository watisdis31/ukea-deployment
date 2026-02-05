const client = require('../helpers/uploadcare');
const {Product, User, Category} = require('../models');
const {fileInfo, UploadcareSimpleAuthSchema} = require('@uploadcare/rest-client')
const uploadcareSimpleAuthSchema = new UploadcareSimpleAuthSchema({
  publicKey: process.env.publicKey,
  secretKey: process.env.secretKey
});
const{Op} = require('sequelize');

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

    static async findAllPub(req, res, next) {
        try {
            const {search, sort, filter, page = 1, limit = 10} = req.query;

            const where = {};
            if (search) where.name = { [Op.iLike]: `%${search}%` };

            if (filter) where.CategoryId = filter;

            const products = await Product.findAll({
                where,
                include: [Category],
                order: [['createdAt', sort === 'DESC' ? 'DESC' : 'ASC']],
                limit: +limit,
                offset: (+page - 1) * +limit
            });

            res.status(200).json({message: 'Succeed reading products', product: products});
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

    static async findByIdPub(req, res, next) {
        try {
            const {id} = req.params
            const product = await Product.findByPk(id, {
                include: [Category]
            });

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

    static async uploadImg(req, res, next) {
        try {
            const {id} = req.params;

            if (!req.file) {
                throw {
                    name: 'Bad Request',
                    statusCode: 400,
                    message: 'Image is required'
                }
            }

            const foundProduct = await Product.findByPk(id);

            if (!foundProduct) {
                throw {
                    name: 'Not Found',
                    statusCode: 404,
                    message: 'Product not found'
                };
            }

            const result = await client.uploadFile(req.file.buffer, {
                fileName: req.file.originalname,
                contentType: req.file.mimetype
            });

            const data = await fileInfo({
                uuid: result.uuid
            }, {
                authSchema: uploadcareSimpleAuthSchema
            })
            
            const imgUrl = data.originalFileUrl;

            await foundProduct.update({
                imgUrl: imgUrl
            });


            res.status(200).json({message: 'Success', data: foundProduct});
        } catch (error) {
            next(error)
        }
    }
}

module.exports = ProductController;