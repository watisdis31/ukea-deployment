'use strict';
const {
  Model
} = require('sequelize');
const {hashPassword} = require('../helpers/bcrypt');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.hasMany(models.Product, {
        foreignKey: 'UserId'
      })
    }
  }
  User.init({
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        msg: 'Username already taken'
      },
      validate: {
        notNull: {
          msg: 'Username required!'
        },
        notEmpty: {
          msg: 'Username required!'
        }
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        msg: 'Email already taken'
      },
      validate: {
        notNull: {
          msg: 'Email required!'
        },
        notEmpty: {
          msg: 'Email required!'
        },
        isEmail: {
          msg: 'Invalid email format'
        }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: 'Password required!'
        },
        notEmpty: {
          msg: 'Password required!'
        },
        len: {
          args: [5],
          msg: 'Password minimum 5 characters'
        }
      }
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'Staff',
      allowNull: false,
      validate: {
        notNull: {
          msg: 'Role required!'
        },
        notEmpty: {
          msg: 'Role required!'
        }
      },
    },
    phoneNumber: DataTypes.STRING,
    address: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'User',
  });
  User.beforeCreate(user => {
    user.password = hashPassword(user.password);
  })

  return User;
};