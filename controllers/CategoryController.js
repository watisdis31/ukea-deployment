const {Category} = require('../models');

class CategoryController {
    static async create(req, res) {
        try {
            const {name} = req.body;
            const category = await Category.create({name});

            res.status(201).json({
                message: `Created new category: ${category.name}`, category
            })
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
    static async findAll(req, res) {
        try {
            const categories = await Category.findAll()
            res.status(200).json({message: 'Succeed reading categories', categories});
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
            const {id} = req.params;
            const {name} = req.body;

            const category = await Category.findByPk(id);

            if (!category) throw {name: 'NotFound'};

            await category.update({name});

            res.status(200).json({message: `Updated category ${category.name}`, category});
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
            const {id} = req.params;
            const category = await Category.findByPk(id);

            if (!category) throw {name: 'NotFound'};

            await category.destroy();

            res.status(200).json({message: 'Success delete category', category});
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

module.exports = CategoryController;