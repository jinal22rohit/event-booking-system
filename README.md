# Event Booking System API

A RESTful backend for managing events and bookings, built with **Node.js**, **Express**, **MongoDB**, and **JWT authentication**.

---

## Features

- User registration and login with JWT authentication (7-day tokens)
- Role-based access control: **Admin** and **User** roles
- Event creation, listing, filtering by date range, and pagination
- Real-time seat availability tracking on bookings
- Rate limiting on sensitive endpoints
- Export all bookings as a CSV file
- Swagger/OpenAPI documentation

---

## Tech Stack

| Layer          | Technology                  |
|----------------|-----------------------------|
| Runtime        | Node.js                     |
| Framework      | Express.js                  |
| Database       | MongoDB with Mongoose        |
| Authentication | JWT (jsonwebtoken)           |
| Password Hash  | bcryptjs                    |
| Rate Limiting  | express-rate-limit           |
| CSV Export     | json2csv                    |
| API Docs       | swagger-jsdoc + swagger-ui  |

---

## Project Structure

```
event-booking-system/
├── src/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, login, getMe
│   │   ├── eventController.js  # CRUD for events
│   │   └── bookingController.js# Book, myBookings, exportCSV
│   ├── middleware/
│   │   ├── auth.js             # protect + authorize(role)
│   │   ├── rateLimiter.js      # authLimiter + apiLimiter
│   │   └── errorHandler.js     # Global error handler
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Event.js            # Event schema
│   │   └── Booking.js          # Booking schema
│   ├── routes/
│   │   ├── authRoutes.js       # /register /login /me
│   │   ├── eventRoutes.js      # /events CRUD
│   │   └── bookingRoutes.js    # /bookings
│   ├── services/
│   │   ├── authService.js      # Business logic for auth
│   │   ├── eventService.js     # Business logic for events
│   │   └── bookingService.js   # Business logic for bookings
│   └── app.js                  # Express app entry point
├── .env.example
├── package.json
└── README.md
```

---

## Setup Instructions

### 1. Prerequisites

- Node.js >= 16.x
- MongoDB running locally or a MongoDB Atlas URI

### 2. Clone & Install

```bash
git clone <your-repo-url>
cd event-booking-system
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/event-booking
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

### 4. Run the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:3000`  
API Docs at: `http://localhost:3000/api-docs`

---

## API Endpoints

### Auth

| Method | Endpoint       | Access  | Description                        |
|--------|----------------|---------|------------------------------------|
| POST   | /api/register  | Public  | Register a new user                |
| POST   | /api/login     | Public  | Login and receive JWT token        |
| GET    | /api/me        | Private | Get current logged-in user profile |

### Events

| Method | Endpoint          | Access      | Description                        |
|--------|-------------------|-------------|------------------------------------|
| GET    | /api/events       | Public      | List all events (filter + paginate)|
| GET    | /api/events/:id   | Public      | Get a single event by ID           |
| POST   | /api/events       | Admin only  | Create a new event                 |
| PUT    | /api/events/:id   | Admin only  | Update an event                    |
| DELETE | /api/events/:id   | Admin only  | Delete an event                    |

**Query Parameters for GET /api/events:**
- `start` — Filter from date e.g. `2024-01-01`
- `end` — Filter to date e.g. `2024-12-31`
- `page` — Page number (default: 1)
- `limit` — Results per page (default: 10)

Example: `GET /api/events?start=2024-01-01&end=2024-12-31&page=1&limit=5`

### Bookings

| Method | Endpoint              | Access      | Description                        |
|--------|-----------------------|-------------|------------------------------------|
| POST   | /api/bookings         | Private     | Book seats for an event            |
| GET    | /api/bookings/my      | Private     | Get current user's bookings        |
| GET    | /api/bookings/export  | Admin only  | Download all bookings as CSV       |

---

## Request & Response Examples

### Register
```json
POST /api/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "admin"
}
```

### Login
```json
POST /api/login
{
  "email": "john@example.com",
  "password": "secret123"
}

Response:
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": { "id": "...", "name": "John Doe", "email": "...", "role": "admin" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5..."
  }
}
```

### Create Event (Admin)
```json
POST /api/events
Authorization: Bearer <token>
{
  "name": "Tech Conference 2024",
  "date": "2024-06-15",
  "capacity": 200
}
```

### Book Seats
```json
POST /api/bookings
Authorization: Bearer <token>
{
  "eventId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "seats": 2
}
```

---

## Authentication

All protected routes require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your_token_here>
```

---

## Role-Based Access

| Role  | Permissions                                         |
|-------|-----------------------------------------------------|
| user  | View events, book seats, view own bookings          |
| admin | All user permissions + create/update/delete events, export CSV |

---

## Rate Limiting

| Endpoint         | Limit                     |
|------------------|---------------------------|
| /api/register    | 10 requests per 15 minutes |
| /api/login       | 10 requests per 15 minutes |
| All other routes | 60 requests per minute     |

---

## Database Schema

### Users
| Field     | Type   | Notes                    |
|-----------|--------|--------------------------|
| id        | ObjectId | Auto-generated         |
| name      | String | Required                 |
| email     | String | Unique, required         |
| password  | String | Hashed with bcrypt       |
| role      | String | 'user' or 'admin'        |

### Events
| Field          | Type     | Notes                    |
|----------------|----------|--------------------------|
| id             | ObjectId | Auto-generated           |
| name           | String   | Required                 |
| date           | Date     | Required                 |
| capacity       | Number   | Required, min 1          |
| availableSeats | Number   | Auto-set from capacity   |
| createdBy      | ObjectId | Ref to User              |

### Bookings
| Field     | Type     | Notes                       |
|-----------|----------|-----------------------------|
| id        | ObjectId | Auto-generated              |
| user      | ObjectId | Ref to User                 |
| event     | ObjectId | Ref to Event                |
| seats     | Number   | Number of seats booked      |
| status    | String   | 'confirmed' or 'cancelled'  |

---

## API Documentation

Interactive Swagger docs are available at:

```
http://localhost:3000/api-docs
```
