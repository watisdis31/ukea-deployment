const {test, expect, describe, beforeAll, afterAll} = require('@jest/globals');
const request = require('supertest');
const app = require('../app');
const fs = require('fs').promises;
const {sequelize} = require('../models');
const queryInterface = sequelize.getQueryInterface();
const {signToken} = require('../helpers/jwt');
const {hashPassword} = require('../helpers/bcrypt');
const { application } = require('express');

let adminToken;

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

    adminToken = signToken({
        id: admin.id,
        email: admin.email,
        role: admin.role
    });
});

afterAll(async () => {
    await sequelize.queryInterface.bulkDelete('Users', null, {
        cascade: true,
        truncate: true,
        restartIdentity: true
    });
});

describe('POST /users/login', () => {
    test('success login admin', async () => {
        const data = {
            email: 'iamadmin@mail.com',
            password: 'admin123'
        };

        const response = await request(app).post('/users/login').send(data);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('access_token', expect.any(String));
    });

    test('email not registered', async () => {
        const data = {
            email: 'notexist@mail.com',
            password: 'admin123'
        };

        const response = await request(app).post('/users/login').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    })

    test('email not provided', async () => {
        const data = {
            password: 'admin123'
        };

        const response = await request(app).post('/users/login').send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('password not provided', async () => {
        const data = {
            email: 'iamadmin@mail.com'
        };

        const response = await request(app).post('/users/login').send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('invalid password', async () => {
        const data = {
            email: 'iamadmin@mail.com',
            password: 'nottherightpassword'
        };

        const response = await request(app).post('/users/login').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
});

describe('POST /users/register', () => {
    test ('success registered and staff as default role', async () => {
        const data = {
            username: 'newstaff',
            email: 'newstaff@mail.com',
            password: '12345'
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('user', expect.any(Object));
    });

    test('email already registered', async () => {
        const data = {
            email: 'iamadmin@mail.com',
            password: '12345'
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test("admin haven't logged in", async () => {
        const data = {
            username: 'staff2',
            email: 'staff2@mail.com',
            password: '12345'
        };
        const response = await request(app).post('/users/register').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('email not provided', async () => {
        const data = {
            username: 'staffa',
            password: '12345'
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('password not provided', async () => {
        const data = {
            username: 'staffa',
            email: 'staffa@mail.com'
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('email empty string', async () => {
        const data = {
            username: 'staffa',
            email: '',
            password: '12345'
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('password empty string', async () => {
        const data = {
            username: 'staffa',
            email: 'staffa@gmail.com',
            password: ''
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('invalid email format', async () => {
        const data = {
            username: 'staffa',
            email: 'email-format',
            password: '12345'
        };

        const response = await request(app).post('/users/register').set('Authorization', `Bearer ${adminToken}`).send(data);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });

    test('invalid token', async () => {
        const data = {
            username: 'staffa',
            email: 'staffa@mail.com',
            password: '12345'
        };

        const response = await request(app).post('/users/register').set('Authorization', 'Bearer asdf').send(data);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message', expect.any(String));
    });
})