'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const products = require('../data/products.json');
    products.forEach(el => {
      delete el.id
      el.createdAt = el.updatedAt = new Date()
    });

    await queryInterface.bulkInsert('Products', products, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Products', null, {
      restartIdentity: true,
      truncate: true,
      cascade: true
    });
  }
};
