# 🍽️ FoodFinder Backend

> A robust GraphQL API backend for an interactive restaurant discovery platform with AI-powered recommendations, real-time crowd data, and comprehensive order management.

[![Node.js](https://img.shields.io/badge/Node.js-16+-green?logo=node.js)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![GraphQL](https://img.shields.io/badge/GraphQL-Apollo-purple?logo=graphql)](https://www.apollographql.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-5.0+-green?logo=mongodb)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Express-4.18-black?logo=express)](https://expressjs.com/)

## ✨ Features

### 🎯 Core Features
- **🔍 GraphQL API** - Type-safe GraphQL API with Apollo Server Express
- **🔐 JWT Authentication** - Secure token-based authentication with role-based access control
- **🗄️ MongoDB Database** - Scalable NoSQL database with Mongoose ODM
- **🏪 Restaurant Management** - Full CRUD operations for restaurants with geospatial queries
- **🍽️ Menu Management** - Complete menu item management system
- **⭐ Review System** - User ratings and reviews with automatic rating calculations
- **🤖 AI Recommendations** - Intelligent restaurant recommendations based on:
  - User preferences (cuisine, price range, distance)
  - Restaurant ratings and popularity
  - Real-time crowd levels
  - Location proximity using geospatial queries
- **👥 Real-time Crowd Data** - Track and update restaurant crowd levels and visitor counts
- **🛒 Shopping Cart** - Multi-restaurant cart management
- **📦 Order Management** - Complete order lifecycle (Pending → Confirmed → Preparing → Ready → Completed)
- **📊 Analytics Dashboard** - Comprehensive admin analytics with statistics and insights

### 🎨 Technical Features
- **📍 Geospatial Queries** - MongoDB 2dsphere indexes for location-based searches
- **⚡ Optimized Performance** - Efficient database queries with proper indexing
- **🛡️ Input Validation** - Joi and Zod schema validation
- **🔒 Security** - Password hashing with bcrypt, JWT tokens, CORS protection
- **📝 Type Safety** - Full TypeScript implementation
- **🧪 Error Handling** - Comprehensive error handling with GraphQL error format

## 🛠️ Tech Stack

### Core Framework
- **[Node.js](https://nodejs.org/)** - JavaScript runtime
- **[Express.js](https://expressjs.com/)** - Web application framework
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe development

### GraphQL & API
- **[Apollo Server Express](https://www.apollographql.com/docs/apollo-server/)** - GraphQL server
- **[GraphQL](https://graphql.org/)** - Query language and runtime
- **[GraphQL Tag](https://github.com/apollographql/graphql-tag)** - GraphQL query parsing

### Database & ODM
- **[MongoDB](https://www.mongodb.com/)** - NoSQL document database
- **[Mongoose](https://mongoosejs.com/)** - MongoDB object modeling

### Authentication & Security
- **[JSON Web Token](https://jwt.io/)** - Token-based authentication
- **[bcryptjs](https://github.com/dcodeIO/bcrypt.js)** - Password hashing
- **[CORS](https://github.com/expressjs/cors)** - Cross-origin resource sharing

### Validation & Utilities
- **[Joi](https://joi.dev/)** - Schema validation
- **[Zod](https://zod.dev/)** - TypeScript-first schema validation
- **[dotenv](https://github.com/motdotla/dotenv)** - Environment variable management

## 🚀 Getting Started

### Prerequisites

- **Node.js** 16.0 or higher
- **MongoDB** 5.0 or higher (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **npm** 9.0 or higher (or yarn/pnpm)

### Installation

1. **Navigate to the backend directory:**
   ```bash
   cd food-finder-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Copy the example environment file:
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and configure the following:
   ```env
   # Server Configuration
   PORT=4000
   NODE_ENV=development
   
   # MongoDB Configuration
   # For MongoDB Atlas (Cloud):
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-finder?retryWrites=true&w=majority
   # For Local MongoDB:
   # MONGODB_URI=mongodb://localhost:27017/food-finder
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   JWT_REFRESH_EXPIRES_IN=30d
   
   # CORS Configuration (optional)
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB:**
   
   - **Local MongoDB**: Ensure MongoDB is running on your system
   - **MongoDB Atlas**: Use the connection string from your Atlas cluster

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Access the GraphQL Playground:**
   
   Navigate to [http://localhost:4000/graphql](http://localhost:4000/graphql)

### Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start production server
npm start

# Run ESLint
npm run lint

# Run tests
npm test
```

## 📁 Project Structure

```
food-finder-backend/
├── src/
│   ├── app.ts                    # Express app and Apollo Server setup
│   ├── server.ts                 # Server entry point
│   │
│   ├── config/                   # Configuration files
│   │   ├── db.ts                 # MongoDB connection
│   │   └── jwt.ts                # JWT configuration
│   │
│   ├── graphql/                  # GraphQL implementation
│   │   ├── schemas/              # GraphQL type definitions
│   │   │   └── index.ts          # Schema definitions
│   │   ├── resolvers/            # GraphQL resolvers
│   │   │   ├── analytics.resolver.ts
│   │   │   ├── auth.resolver.ts
│   │   │   ├── cart.resolver.ts
│   │   │   ├── crowd.resolver.ts
│   │   │   ├── menu.resolver.ts
│   │   │   ├── order.resolver.ts
│   │   │   ├── restaurant.resolver.ts
│   │   │   ├── review.resolver.ts
│   │   │   ├── user.resolver.ts
│   │   │   └── index.ts          # Resolver aggregation
│   │   ├── context.ts            # GraphQL context creation
│   │   └── types.ts              # TypeScript types for GraphQL
│   │
│   ├── models/                   # Mongoose models
│   │   ├── Cart.ts               # Shopping cart model
│   │   ├── CrowdData.ts          # Crowd data model
│   │   ├── Menu.ts               # Menu item model
│   │   ├── Order.ts              # Order model
│   │   ├── Restaurant.ts         # Restaurant model
│   │   ├── Review.ts             # Review model
│   │   └── User.ts               # User model
│   │
│   ├── services/                 # Business logic services
│   │   ├── analytics.service.ts  # Analytics calculations
│   │   ├── auth.service.ts       # Authentication logic
│   │   ├── cart.service.ts       # Cart operations
│   │   ├── crowd.service.ts      # Crowd data management
│   │   ├── menu.service.ts       # Menu operations
│   │   ├── order.service.ts      # Order management
│   │   ├── recommendation.service.ts  # AI recommendation engine
│   │   ├── restaurant.service.ts # Restaurant operations
│   │   └── review.service.ts     # Review operations
│   │
│   ├── middleware/              # Express middleware
│   │   └── auth.middleware.ts    # Authentication middleware
│   │
│   └── utils/                    # Utility functions
│       ├── distance.ts           # Distance calculations
│       ├── graphql-auth.ts       # GraphQL auth helpers
│       ├── jwt.ts                # JWT utilities
│       └── validation.ts         # Validation helpers
│
├── env.example                   # Environment variables template
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

## 📚 GraphQL API Documentation

### Endpoint

- **GraphQL Endpoint**: `http://localhost:4000/graphql`
- **GraphQL Playground**: Available at the same URL in development mode
- **Health Check**: `http://localhost:4000/health`

### Authentication

All authenticated queries and mutations require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Role-Based Access Control

- **USER**: Can view restaurants, add reviews, manage favorites, get recommendations, manage cart and orders
- **ADMIN**: All USER permissions + create/update/delete restaurants, manage menus, update crowd data, view analytics

### Example Queries

#### Register a User

```graphql
mutation {
  registerUser(input: {
    name: "John Doe"
    email: "john@example.com"
    password: "password123"
    role: USER
  }) {
    token
    user {
      id
      name
      email
      role
    }
  }
}
```

#### Login

```graphql
mutation {
  loginUser(input: {
    email: "john@example.com"
    password: "password123"
  }) {
    token
    user {
      id
      name
      email
    }
  }
}
```

#### Get Restaurants with Filters

```graphql
query {
  getRestaurants(
    filter: {
      cuisine: "Italian"
      minRating: 4.0
      maxDistance: 5
      location: {
        lat: 40.7128
        lng: -74.0060
      }
    }
    limit: 10
  ) {
    id
    name
    description
    cuisineType
    rating {
      average
      count
    }
    crowdLevel
    location {
      lat
      lng
    }
  }
}
```

#### Get Nearby Restaurants

```graphql
query {
  getNearbyRestaurants(
    location: {
      lat: 40.7128
      lng: -74.0060
    }
    radius: 5.0
    limit: 20
  ) {
    id
    name
    cuisineType
    rating {
      average
    }
    location {
      lat
      lng
    }
  }
}
```

#### Get User Recommendations

```graphql
query {
  getUserRecommendations(limit: 5) {
    restaurant {
      id
      name
      rating {
        average
      }
      crowdLevel
    }
    score
    reasons
  }
}
```

#### Get Restaurant Details with Menu and Reviews

```graphql
query {
  getRestaurantById(id: "restaurant_id_here") {
    id
    name
    description
    cuisineType
    rating {
      average
      count
    }
    menuItems {
      id
      name
      description
      price
      category
      image
    }
    reviews(limit: 10) {
      id
      rating
      comment
      user {
        name
      }
      createdAt
    }
  }
}
```

### Example Mutations

#### Create Restaurant (Admin Only)

```graphql
mutation {
  createRestaurant(input: {
    name: "Pizza Palace"
    description: "Best pizza in town"
    cuisineType: "Italian"
    location: {
      lat: 40.7128
      lng: -74.0060
    }
    address: "123 Main St, New York, NY"
    openingHours: [
      {
        day: "Monday"
        open: "09:00"
        close: "22:00"
        isClosed: false
      }
    ]
  }) {
    id
    name
    createdAt
  }
}
```

#### Add Review

```graphql
mutation {
  addReview(input: {
    restaurantId: "restaurant_id_here"
    rating: 5
    comment: "Great food and service!"
  }) {
    id
    rating
    comment
    createdAt
  }
}
```

#### Add to Cart

```graphql
mutation {
  addToCart(
    restaurantId: "restaurant_id_here"
    menuItemId: "menu_item_id_here"
    quantity: 2
  ) {
    id
    items {
      menuItem {
        name
        price
      }
      quantity
      price
    }
    totalAmount
  }
}
```

#### Create Order

```graphql
mutation {
  createOrder(input: {
    restaurantId: "restaurant_id_here"
    deliveryAddress: "123 Main St, New York, NY"
    deliveryLocation: {
      lat: 40.7128
      lng: -74.0060
    }
    specialInstructions: "Please ring the doorbell"
  }) {
    id
    status
    totalAmount
    items {
      name
      quantity
      price
    }
    createdAt
  }
}
```

#### Update Crowd Data (Admin Only)

```graphql
mutation {
  updateCrowdData(input: {
    restaurantId: "restaurant_id_here"
    currentVisitors: 45
    crowdLevel: MEDIUM
  }) {
    id
    currentVisitors
    crowdLevel
    lastUpdated
  }
}
```

#### Get Analytics (Admin Only)

```graphql
query {
  getAnalytics {
    totalRestaurants
    totalUsers
    totalOrders
    totalRevenue
    averageRatings
    ordersByStatus {
      pending
      confirmed
      preparing
      ready
      completed
      cancelled
    }
    mostVisitedRestaurants {
      restaurant {
        name
      }
      visitCount
      averageRating
    }
  }
}
```

## 🗄️ Database Models

### User
- Basic user information (name, email, password)
- Preferences (cuisine, price range, max distance)
- Favorite restaurants (array of references)
- Location (lat, lng) for proximity calculations
- Role (USER | ADMIN)

### Restaurant
- Restaurant details (name, description, cuisine type)
- GeoJSON location for geospatial queries
- Rating (average, count) - calculated from reviews
- Crowd level (LOW | MEDIUM | HIGH)
- Opening hours (array of day schedules)
- Images (array of URLs)
- Owner reference (User ID)

### Menu
- Menu items linked to restaurants
- Price, category, description
- Image URL
- Timestamps

### Review
- User reviews for restaurants
- Rating (1-5 stars)
- Comments (optional)
- User and restaurant references
- Timestamps

### CrowdData
- Real-time visitor count
- Crowd level (LOW | MEDIUM | HIGH)
- Restaurant reference
- Last updated timestamp

### Cart
- User reference
- Restaurant reference
- Items (menu item ID, quantity, price)
- Total amount (calculated)
- Timestamps

### Order
- User and restaurant references
- Items (menu item details, quantity, price)
- Total amount
- Status (PENDING | CONFIRMED | PREPARING | READY | COMPLETED | CANCELLED)
- Delivery address and location
- Special instructions
- Timestamps

## 🎯 Recommendation Algorithm

The recommendation engine uses a weighted scoring system to rank restaurants:

1. **Distance Score (0-30 points)**: Closer restaurants score higher
   - Calculated using Haversine formula
   - Normalized based on user's max distance preference

2. **Cuisine Match (0-25 points)**: Matches user's cuisine preferences
   - Exact match: 25 points
   - Partial match: 15 points
   - No match: 0 points

3. **Rating Score (0-20 points)**: Higher rated restaurants score better
   - 5.0 stars: 20 points
   - 4.0 stars: 16 points
   - 3.0 stars: 12 points
   - Linear scaling

4. **Popularity Score (0-10 points)**: Based on review count
   - More reviews = higher popularity score

5. **Crowd Level (0-15 points)**: Lower crowd = higher score
   - LOW: 15 points
   - MEDIUM: 8 points
   - HIGH: 3 points

6. **Price Range (0-10 points)**: Matches user's budget preferences
   - Exact match: 10 points
   - Close match: 5 points
   - No match: 0 points

Total score determines ranking, with top N restaurants returned along with explanation reasons.

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Joi and Zod schema validation
- **Role-Based Access Control**: USER and ADMIN roles
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Error Handling**: Secure error messages without exposing sensitive information
- **Environment Variables**: Sensitive data stored in environment variables

## 🌐 Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `4000` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `MONGODB_URI` | MongoDB connection string | - | **Yes** |
| `JWT_SECRET` | JWT signing secret | - | **Yes** |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` | No |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | `30d` | No |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` | No |

## 🏗️ Architecture Patterns

### Service Layer Pattern
Business logic is separated from resolvers into service classes:
- Resolvers handle GraphQL-specific concerns
- Services contain business logic and database operations
- Promotes code reusability and testability

### Repository Pattern (via Mongoose)
- Models define data structure and validation
- Services interact with models
- Clean separation of data access logic

### Middleware Pattern
- Authentication middleware for protected routes
- GraphQL context creation for request handling
- Error formatting middleware

## 🧪 Development

### Code Quality

- **TypeScript** - Full type safety across the application
- **ESLint** - Code linting with TypeScript rules
- **Strict Mode** - TypeScript strict mode enabled
- **Error Handling** - Comprehensive error handling with GraphQL error format

### Best Practices

- ✅ Service layer separation
- ✅ TypeScript interfaces for all types
- ✅ Input validation with Joi/Zod
- ✅ Proper error handling
- ✅ Geospatial indexing for location queries
- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ Role-based access control

## 📦 Dependencies

### Core Dependencies
- `express` - Web framework
- `apollo-server-express` - GraphQL server
- `graphql` - GraphQL implementation
- `graphql-tag` - GraphQL query parsing
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - JWT handling
- `bcryptjs` - Password hashing

### Validation & Utilities
- `joi` - Schema validation
- `zod` - TypeScript-first validation
- `cors` - CORS middleware
- `dotenv` - Environment variables

### Development Dependencies
- `typescript` - TypeScript compiler
- `ts-node-dev` - Development server with hot reload
- `@types/*` - TypeScript type definitions
- `eslint` - Code linting

## 🚀 Building for Production

1. **Build TypeScript:**
   ```bash
   npm run build
   ```

2. **Set production environment variables:**
   ```env
   NODE_ENV=production
   MONGODB_URI=your_production_mongodb_uri
   JWT_SECRET=your_production_jwt_secret
   ```

3. **Start the production server:**
   ```bash
   npm start
   ```

4. **Or deploy to your preferred platform:**
   - [Heroku](https://www.heroku.com/)
   - [AWS](https://aws.amazon.com/)
   - [Google Cloud Platform](https://cloud.google.com/)
   - [DigitalOcean](https://www.digitalocean.com/)
   - [Railway](https://railway.app/)
   - [Render](https://render.com/)

## 📝 License

ISC

## 👤 Author

**Ruhul Amin Parvez**

---

<div align="center">
  <p>Built with ❤️ using Node.js, Express, GraphQL, and MongoDB</p>
  <p>⭐ Star this repo if you find it helpful!</p>
  <p>Built for WP3 / Final Year Project</p>
</div>
