# 🍽️ Food Finder Backend

Interactive Restaurant Finder & Food Recommendation System Backend built with Node.js, Express.js, GraphQL, MongoDB, and JWT authentication.

## 📋 Features

- **GraphQL API** with Apollo Server
- **JWT Authentication** with role-based access control (User, Admin)
- **MongoDB** with Mongoose ODM
- **Restaurant Management** - Full CRUD operations for restaurants
- **Menu Management** - Add, update, and delete menu items
- **Review System** - Users can rate and review restaurants
- **Recommendation Engine** - Personalized restaurant recommendations based on:
  - User preferences (cuisine, price range, distance)
  - Restaurant ratings and popularity
  - Real-time crowd levels
  - Location proximity
- **Real-time Crowd Data** - Track and update restaurant crowd levels
- **Analytics Dashboard** - Admin analytics for restaurants and users
- **Geospatial Queries** - Find nearby restaurants using MongoDB geospatial indexes

## 🏗️ Architecture

```
backend/
├── src/
│   ├── config/          # Configuration files (DB, JWT)
│   ├── graphql/         # GraphQL schema and resolvers
│   │   ├── schemas/     # Type definitions
│   │   ├── resolvers/   # Query and mutation resolvers
│   │   └── context.ts    # GraphQL context
│   ├── models/          # MongoDB models (User, Restaurant, Menu, Review, CrowdData)
│   ├── services/        # Business logic services
│   ├── middleware/      # Express middleware (auth, validation)
│   ├── utils/           # Utility functions (JWT, validation, distance)
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone ruhulaminparvez/food-finder-backend
   cd food-finder-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update the configuration values:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure random string for JWT signing
   - `PORT` - Server port (default: 4000)

4. **Start MongoDB**
   Make sure MongoDB is running on your system or use MongoDB Atlas.

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 📚 API Documentation

### GraphQL Endpoint

- **URL**: `http://localhost:4000/graphql`
- **Playground**: Available at the same URL when running in development mode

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

#### Get Restaurants with Filter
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

## 🔐 Authentication

All authenticated queries and mutations require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Role-Based Access Control

- **USER**: Can view restaurants, add reviews, manage favorites, get recommendations
- **ADMIN**: All USER permissions + create/update/delete restaurants, manage menus, update crowd data, view analytics

## 📊 Database Models

### User
- Basic user information
- Preferences (cuisine, price range, max distance)
- Favorite restaurants
- Location (lat, lng)
- Role (USER | ADMIN)

### Restaurant
- Restaurant details
- GeoJSON location for geospatial queries
- Rating (average, count)
- Crowd level
- Opening hours
- Owner reference

### Menu
- Menu items linked to restaurants
- Price, category, description
- Images

### Review
- User reviews for restaurants
- Rating (1-5)
- Comments
- Timestamps

### CrowdData
- Real-time visitor count
- Crowd level (LOW | MEDIUM | HIGH)
- Last updated timestamp

## 🎯 Recommendation Algorithm

The recommendation engine uses a weighted scoring system:

1. **Distance Score (0-30 points)**: Closer restaurants score higher
2. **Cuisine Match (0-25 points)**: Matches user's cuisine preferences
3. **Rating Score (0-20 points)**: Higher rated restaurants score better
4. **Popularity Score (0-10 points)**: Based on review count
5. **Crowd Level (0-15 points)**: Lower crowd = higher score
6. **Price Range (0-10 points)**: Matches user's budget preferences

Total score determines ranking, with top N restaurants returned.

## 🛠️ Development

### Project Structure

- **Services**: Business logic separated from resolvers
- **Models**: Mongoose schemas with validation
- **Resolvers**: GraphQL query/mutation handlers
- **Middleware**: Authentication and authorization
- **Utils**: Reusable utility functions

### Code Quality

- TypeScript for type safety
- Joi for input validation
- Error handling with GraphQL error format
- Clean separation of concerns

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/food-finder` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `NODE_ENV` | Environment mode | `development` |

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Input validation with Joi
- Role-based access control
- CORS configuration
- Error handling without exposing sensitive information

## 📦 Dependencies

### Core
- `express` - Web framework
- `apollo-server-express` - GraphQL server
- `graphql` - GraphQL implementation
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - JWT handling
- `bcryptjs` - Password hashing

### Utilities
- `joi` - Input validation
- `cors` - CORS middleware
- `dotenv` - Environment variables

## 🧪 Testing

```bash
npm test
```

## 📄 License

ISC

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ for WP3 / Final Year Project
