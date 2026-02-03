const {Product} = require('../models');

async function authorizeProduct (req, res, next) {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            throw {
                name: 'Not Found',
                statusCode: 404,
                message: 'Data not found'
            }
        }
    
        if (req.user.role === 'Admin') {
        } else if (product.UserId !== req.user.id) {
            throw {
                name: 'Forbidden',
                statusCode: 403,
                message: 'This product does not belongs to you'
            }
        }
        next();
    } catch (error) {
        next(error);
    }
}

module.exports = authorizeProduct;