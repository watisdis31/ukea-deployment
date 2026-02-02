'use strict';

const {hashPassword} = require('../helpers/bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const users = require('../data/users.json');
    users.forEach(el => {
      delete el.id
      el.createdAt = el.updatedAt = new Date()
      el.password = hashPassword(el.password)
    });

   await queryInterface.bulkInsert('Users', users, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', null, {
      restartIdentity: true,
      truncate: true,
      cascade: true
    });
  }
};
