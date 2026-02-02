[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=22476187&assignment_repo_type=AssignmentRepo)
# P2-Challenge-1 (Server Side)

> Tuliskan API Docs kamu di sini

# 📘 Furniture Store REST API

## Base URL
http://localhost:3000

---

## 👤 User

### Register
POST /users/register

Request Body:
{
  "username": "staff1",
  "email": "staff1@mail.com",
  "password": "12345"
}

Success Response (201):
{
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "username": "staff1",
    "email": "staff1@mail.com",
    "role": "Staff"
  }
}

Error Response (400):
{
  "message": ["Email already taken"]
}

### Login
POST /users/login

Request Body:
{
  "email": "staff1@mail.com",
  "password": "12345"
}

Success Response (201):
"your access token"

Error Response (400):
{
  "message": ["Invalid input"]
}

Error Response (401):
{
  "message": ["Invalid email/password"]
}

---

## 🗂️ Categories

Create Category  
POST /categories

Get All Categories  
GET /categories

Update Category  
PUT /categories/:id

Delete Category  
DELETE /categories/:id

---

## 🛋️ Products

Create Product  
POST /products

Request Body:
{
  "name": "Wooden Chair",
  "description": "Comfortable chair",
  "price": 500000,
  "stock": 10,
  "imgUrl": "https://image.com/chair.jpg",
  "CategoryId": 1,
  "UserId": 1
}

---

Get All Products  
GET /products  
Response includes User (without password) and Category

---

Get Product By Id  
GET /products/:id

Error Response (404):
{
  "message": "Product not found"
}

---

Update Product  
PUT /products/:id

Delete Product  
DELETE /products/:id

---

## ❗ Error Codes

200  Success  
201  Created  
400  Validation Error  
404  Data Not Found  
500  Internal Server Error  

---

## 🧠 Notes
- Default role: Staff
- Password hashed using bcrypt
- Email & username are unique
- Built with Express & Sequelize
