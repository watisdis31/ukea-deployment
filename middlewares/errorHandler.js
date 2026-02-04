function errorHandler(err, req, res, next) {
    switch (err.name) {
        case 'Login Error':
        case 'Bad Request':
        case 'Unauthorized':
        case 'Forbidden':
        case 'Not Found': {
            res.status(err.statusCode).json({message: err.message})
            break;
        }

        case 'SequelizeValidationError':
        case 'SequelizeUniqueConstraintError': {
            res.status(400).json({message: err.errors[0].message})
            break;
        }

        case 'SequelizeDatabaseError': {
            res.status(400).json({message: 'Invalid input'})
            break;
        }
    
        default:
            res.status(500).json({message: 'Internal Server Error'});
    }
}

module.exports = errorHandler;