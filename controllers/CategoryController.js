const {Category} = require('../models');

class CategoryController {
    static async create(req, res, next) {
        try {
            const {name} = req.body;
            const category = await Category.create({name});

            res.status(201).json({
                message: `Created new category: ${category.name}`, category
            })
        } catch (error) {
            next(error);
        }
    }
    static async findAll(req, res, next) {
        try {
            const categories = await Category.findAll()
            res.status(200).json({message: 'Succeed reading categories', categories});
        } catch (error) {
            next(error);
        }
    }
    static async update(req, res, next) {
        try {
            const {id} = req.params;
            const {name} = req.body;

            if (!name || name.trim() === '') {
                throw {
                    name: 'Bad Request',
                    statusCode: 400,
                    message: 'Name is required'
                }
            }

            const category = await Category.findByPk(id);

            if (!category) {
                throw {
                    name: 'Not Found',
                    statusCode: 404,
                    message: 'Data not found'
                };
            };

            await category.update({name});

            res.status(200).json({message: `Updated category ${category.name}`, category});
        } catch (error) {
            next(error);
        }
    }
    static async delete(req, res, next) {
        try {
            const {id} = req.params;
            const category = await Category.findByPk(id);

            if (!category) {
                throw {
                    name: 'Not Found',
                    statusCode: 404,
                    message: 'Data not found'
                };
            };

            await category.destroy();

            res.status(200).json({message: 'Success delete category', category});
        } catch (error) {
            next(error);
        }
    }
}

module.exports = CategoryController;