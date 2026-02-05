const {test, expect, describe, beforeAll, afterAll} = require('@jest/globals');
const request = require('supertest');
const app = require('../app');
const fs = require('fs').promises;
const {sequelize} = require('../models');
const {signToken} = require('../helpers/jwt');
const {hashPassword} = require('../helpers/bcrypt');
const path = require('path');

let adminToken;
let staffToken;
let productId;
let categoryId;
let productIdForDeleteTest;
let productIdForImage;

beforeAll(async () => {
    let users = JSON.parse(await fs.readFile('./data/users.json', 'utf-8'));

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

    const category = await sequelize.models.Category.create({
        name: 'Electronics'
    });

    categoryId = category.id;

    const productForDelete = await sequelize.models.Product.create({
        name: 'Delete Test Product',
        description: 'test',
        price: 100000,
        stock: 10,
        imgUrl: 'test.png',
        CategoryId: categoryId,
        UserId: admin.id
    });

    productIdForDeleteTest = productForDelete.id;

    const productForImage = await sequelize.models.Product.create({
        name: 'Image Test Product',
        description: 'test',
        price: 100000,
        stock: 10,
        imgUrl: 'test.png',
        CategoryId: categoryId,
        UserId: admin.id
    });

    productIdForImage = productForImage.id;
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

describe('POST /products', () => {
    test('success create product', async () => {
        const data = {
            name: 'Laptop',
            description: 'Gaming Laptop',
            price: 15000000,
            stock: 10,
            imgUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFfORF0UL6Veab8q-REEtR8CjhJlheZnnNVg&s',
            CategoryId: categoryId
        };

        const response = await request(app).post('/products').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('product', expect.any(Object), 'message', expect.any(String));

        productId = response.body.product.id;
    });

    test("failed to create a product because haven't logged in yet", async () => {
        const data = {
            name: 'Laptop'
        };

        const response = await request(app).post('/products').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to create a product because of invalid token', async () => {
        const data = {
            name: 'Laptop'
        };

        const response = await request(app).post('/products').set('Authorization', 'Bearer asdf').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to create a product because of validation error', async () => {
        const data = {
            name: ''
        };

        const response = await request(app).post('/products').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('GET /products', () => {
    test('success getting products', async () => {
        const response = await request(app).get('/products').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('product', expect.any(Array));
    });

    test("failed to get products because haven't logged in yet", async () => {
        const response = await request(app).get('/products');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to get products because of invalid token', async () => {
        const response = await request(app).get('/products').set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('GET /products/:id', () => {
    test('success getting product detail', async () => {
        const response = await request(app).get(`/products/${productId}`).set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('data', expect.any(Object));
    });

    test("failed to get product detail because haven't logged in yet", async () => {
        const response = await request(app).get(`/products/${productId}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to get product detail because of invalid id', async () => {
        const response = await request(app).get('/products/999').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to get product detail because of invalid token', async () => {
        const response = await request(app).get(`/products/${productId}`).set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('PUT /products/:id', () => {
    test('success updating product', async () => {
        const data = {
            name: 'Updated Laptop'
        };

        const response = await request(app).put(`/products/${productId}`).set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('data', expect.any(Object));
    });

    test("failed to update product because haven't logged in yet", async () => {
        const response = await request(app).put(`/products/${productId}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update product because staff is not the owner of the product', async () => {
        const data = {
            name: 'NotOwner'
        };

        const response = await request(app).put(`/products/${productId}`).set('Authorization', `Bearer ${staffToken}`).send(data);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update product because of validation error', async () => {
        const data = {
            name: ''
        };

        const response = await request(app).put(`/products/${productId}`).set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update product because of invalid id', async () => {
        const data = {
            name: 'Updated Laptop'
        };

        const response = await request(app).put('/products/999').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update product because of invalid token', async () => {
        const response = await request(app).put(`/products/${productId}`).set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('DELETE /products/:id', () => {
    test('success deleting a product', async () => {
        const response = await request(app).delete(`/products/${productId}`).set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('data', expect.any(Object));
    });

    test("failed to delete product because haven't logged in yet", async () => {
        const response = await request(app).delete(`/products/${productId}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to delete product because staff is not the owner of the product', async () => {
        const response = await request(app).delete(`/products/${productIdForDeleteTest}`).set('Authorization', `Bearer ${staffToken}`);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to delete product because of invalid id', async () => {
        const response = await request(app).delete('/products/999').set('Authorization', `Bearer ${adminToken}`)

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to delete product because of invalid token', async () => {
        const response = await request(app).delete(`/products/${productId}`).set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});