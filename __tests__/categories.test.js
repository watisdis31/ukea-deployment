const {test, expect, describe, beforeAll, afterAll} = require('@jest/globals');
const request = require('supertest');
const app = require('../app');
const fs = require('fs').promises;
const {sequelize} = require('../models');
const {signToken} = require('../helpers/jwt');
const {hashPassword} = require('../helpers/bcrypt');

let adminToken;
let staffToken;
let categoryId;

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
});

afterAll(async () => {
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

describe('POST /categories', () => {
    test('success create category', async () => {
        const data = {
            name: 'Electronics'
        };

        const response = await request(app).post('/categories').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('category', expect.any(Object), 'message', expect.any(String));
        expect(response.body.category).toHaveProperty('name', 'Electronics');

        categoryId = response.body.category.id;
    });

    test("failed to create a category because haven't logged in yet", async () => {
        const data = {
            name: 'Toys'
        };

        const response = await request(app).post('/categories').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to create a product because of invalid token', async () => {
        const data = {
            name: 'Toys'
        };

        const response = await request(app).post('/categories').set('Authorization', 'Bearer asdf').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to create a product because of validation error', async () => {
        const data = {
            name: ''
        };

        const response = await request(app).post('/categories').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('GET /categories', () => {
    test('success getting categories', async () => {
        const response = await request(app).get('/categories').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('categories', expect.any(Array));
    });

    test("failed to get categories because haven't logged in yet", async () => {
        const response = await request(app).get('/categories');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to get categories because of invalid token', async () => {
        const response = await request(app).get('/categories').set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('PUT /categories/:id', () => {
    test('success updating categories', async () => {
        const data = {
            name: 'Gadgets'
        };

        const response = await request(app).put(`/categories/${categoryId}`).set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('category', expect.any(Object));
    });

    test("failed to update categories because haven't logged in yet", async () => {
        const response = await request(app).put(`/categories/${categoryId}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update categories because staff is not the owner of the categories', async () => {
        const data = {
            name: 'NotOwner'
        };

        const response = await request(app).put(`/categories/${categoryId}`).set('Authorization', `Bearer ${staffToken}`).send(data);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update categories because of validation error', async () => {
        const data = {};

        const response = await request(app).put(`/categories/${categoryId}`).set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update categories because of invalid id', async () => {
        const data = {
            name: 'Gadgets'
        };

        const response = await request(app).put('/categories/999').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to update categories because of invalid token', async () => {
        const response = await request(app).put(`/categories/${categoryId}`).set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('DELETE /categories/:id', () => {
    test('success deleting a categories', async () => {
        const response = await request(app).delete(`/categories/${categoryId}`).set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('category', expect.any(Object));
    });

    test("failed to delete categories because haven't logged in yet", async () => {
        const response = await request(app).delete(`/categories/${categoryId}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to delete categories because staff is not the owner of the categories', async () => {
        const response = await request(app).delete(`/categories/${categoryId}`).set('Authorization', `Bearer ${staffToken}`);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to delete categories because of invalid id', async () => {
        const response = await request(app).delete('/categories/999').set('Authorization', `Bearer ${adminToken}`)

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('failed to delete categories because of invalid token', async () => {
        const response = await request(app).delete(`/categories/${categoryId}`).set('Authorization', 'Bearer asdf');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});