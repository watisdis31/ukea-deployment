const {test, expect, describe, beforeAll, afterAll} = require('@jest/globals');
const request = require('supertest');
const app = require('../app');
const fs = require('fs').promises;
const {sequelize} = require('../models');
const {signToken} = require('../helpers/jwt');
const {hashPassword} = require('../helpers/bcrypt');

let adminToken;
let staffToken;
let categoryIds = [];
let productIds = [];

beforeAll(async () => {
    let users = JSON.parse(await fs.readFile('./data/users.json', 'utf8'));
    users = users.map(el => {
        delete el.id
        el.password = hashPassword(el.password)
        el.createdAt = el.updatedAt = new Date()
        return el;
    });

    await sequelize.queryInterface.bulkInsert('Users', users);

    const admin = await sequelize.models.User.create({
        username: 'admin',
        email: 'iamadmin@mail.com',
        password: 'admin123',
        role: 'Admin'
    });

    const staff = await sequelize.models.User.create({
        username: 'staff',
        email: 'staff@mail.com',
        password: 'staff123'
    });

    adminToken = signToken({
        id: admin.id,
        email: admin.email,
        role: admin.role
    });
    
    staffToken = signToken({
        id: staff.id,
        email: staff.email,
        role: staff.role
    });

    const cat1 = await sequelize.models.Category.create({ name: 'Electronics' });
    const cat2 = await sequelize.models.Category.create({ name: 'Toys' });
    categoryIds.push(cat1.id, cat2.id);
    
    for (let i = 1; i <= 10; i++) {
        const p = await sequelize.models.Product.create({
            name: `Electronics Product ${i}`,
            description: 'this is description',
            price: 20000 + 1,
            stock: 10,
            imgUrl: `img${i}.png`,
            CategoryId: cat1.id,
            UserId: admin.id
        });
        productIds.push(p.id);
    };

    for (let i = 1; i <= 10; i++) {
        const p = await sequelize.models.Product.create({
            name: `Toy Product ${i}`,
            description: 'this is description',
            price: 15000 + 1,
            stock: 5,
            imgUrl: `imgToy${i}.png`,
            CategoryId: cat2.id,
            UserId: admin.id
        });
        productIds.push(p.id);
    };
});

afterAll(async () => {
    await sequelize.queryInterface.bulkDelete('Products', null, {
        cascade: true,
        truncate: true,
        restartIdentity: true
    });

    await sequelize.queryInterface.bulkDelete('Categories', null, {
        cascade: true,
        truncate: true,
        restartIdentity: true
    });

    await sequelize.queryInterface.bulkDelete('Users', null, {
        cascade: true,
        truncate: true,
        restartIdentity: true
    });
});

describe('GET /products/public', () => {
    test('success get products without search query', async () => {
        const response = await request(app).get('/products/public');

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('product', expect.any(Array));
        expect(response.body.product).toHaveLength(10);
    });

    test('success get products with search query', async () => {
        const response = await request(app).get('/products/public').query({search: 'Electronics'});

        expect(response.status).toBe(200);
        expect(response.body.product.every(p => p.CategoryId === categoryIds[0])).toBe(true);
    });

    test('success get products filtered by category', async () => {
        const response = await request(app).get('/products/public').query({filter: categoryIds[1]});

        expect(response.status).toBe(200);
        expect(response.body.product.every(p => p.CategoryId === categoryIds[1])).toBe(true);
        expect(response.body.product).toHaveLength(10);
    });

    test('success get products with pagination', async () => {
        const response = await request(app).get('/products/public').query({page: 2});

        expect(response.status).toBe(200);
        expect(response.body.product).toHaveLength(10);
        expect(response.body.product[0].name).toBe('Toy Product 1');
    });

    test('success get products with sort DESC', async () => {
        const response = await request(app).get('/products/public').query({ sort: 'DESC' });

        expect(response.status).toBe(200);
        expect(response.body.product[0].name).toBe('Toy Product 10');
    });

    test('success get products with sort ASC', async () => {
        const response = await request(app).get('/products/public').query({ sort: 'ASC' });

        expect(response.status).toBe(200);
        expect(response.body.product[0].name).toBe('Electronics Product 1');
    });
});

describe('GET /products/:id/public', () => {
    test('success get product by id', async () => {
        const id = productIds[0];

        const response = await request(app).get(`/products/${id}/public`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('data', expect.any(Object));
        expect(response.body.data.id).toBe(id);
    });

    test('fail get product by invalid id', async () => {
        const response = await request(app).get(`/products/9999/public`);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});