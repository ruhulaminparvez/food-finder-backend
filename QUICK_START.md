# 🚀 Quick Start Guide

## Prerequisites Setup

1. **Install MongoDB**
   - Local: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
   - Cloud: Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier available)

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   cp env.example .env
   ```
   Edit `.env` and set:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A random secure string (use `openssl rand -base64 32`)

4. **Start the Server**
   ```bash
   npm run dev
   ```

5. **Access GraphQL Playground**
   Open browser: `http://localhost:4000/graphql`

## 🔑 First Steps

### 1. Register an Admin User
```graphql
mutation {
  registerUser(input: {
    name: "Admin User"
    email: "admin@example.com"
    password: "admin123"
    role: ADMIN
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

### 2. Login
```graphql
mutation {
  loginUser(input: {
    email: "admin@example.com"
    password: "admin123"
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

**Copy the token** - You'll need it for authenticated requests.

### 3. Create a Restaurant (Admin Only)
Add the token to HTTP Headers in GraphQL Playground:
```
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

```graphql
mutation {
  createRestaurant(input: {
    name: "Pizza Palace"
    description: "Best pizza in town with authentic Italian flavors"
    cuisineType: "Italian"
    location: {
      lat: 40.7128
      lng: -74.0060
    }
    address: "123 Main Street, New York, NY 10001"
    openingHours: [
      {
        day: "Monday"
        open: "09:00"
        close: "22:00"
        isClosed: false
      }
      {
        day: "Tuesday"
        open: "09:00"
        close: "22:00"
        isClosed: false
      }
      {
        day: "Wednesday"
        open: "09:00"
        close: "22:00"
        isClosed: false
      }
      {
        day: "Thursday"
        open: "09:00"
        close: "22:00"
        isClosed: false
      }
      {
        day: "Friday"
        open: "09:00"
        close: "23:00"
        isClosed: false
      }
      {
        day: "Saturday"
        open: "10:00"
        close: "23:00"
        isClosed: false
      }
      {
        day: "Sunday"
        open: "10:00"
        close: "21:00"
        isClosed: false
      }
    ]
    images: ["https://example.com/pizza.jpg"]
  }) {
    id
    name
    createdAt
  }
}
```

### 4. Add Menu Items
```graphql
mutation {
  addMenuItem(input: {
    restaurantId: "RESTAURANT_ID_FROM_STEP_3"
    name: "Margherita Pizza"
    description: "Classic pizza with tomato, mozzarella, and basil"
    price: 12.99
    category: "Pizza"
    image: "https://example.com/margherita.jpg"
  }) {
    id
    name
    price
  }
}
```

### 5. Register a Regular User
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
    }
  }
}
```

### 6. Set User Preferences
```graphql
mutation {
  updatePreferences(input: {
    cuisine: ["Italian", "Mexican"]
    priceRange: {
      min: 10
      max: 50
    }
    maxDistance: 10
  }) {
    id
    preferences {
      cuisine
      priceRange {
        min
        max
      }
      maxDistance
    }
  }
}
```

### 7. Update User Location
```graphql
mutation {
  updateLocation(location: {
    lat: 40.7128
    lng: -74.0060
  }) {
    id
    location {
      lat
      lng
    }
  }
}
```

### 8. Get Recommendations
```graphql
query {
  getUserRecommendations(limit: 5) {
    restaurant {
      id
      name
      cuisineType
      rating {
        average
        count
      }
      crowdLevel
    }
    score
    reasons
  }
}
```

### 9. Add a Review
```graphql
mutation {
  addReview(input: {
    restaurantId: "RESTAURANT_ID"
    rating: 5
    comment: "Amazing food and great service!"
  }) {
    id
    rating
    comment
    createdAt
  }
}
```

### 10. Update Crowd Data (Admin)
```graphql
mutation {
  updateCrowdData(input: {
    restaurantId: "RESTAURANT_ID"
    currentVisitors: 25
    crowdLevel: MEDIUM
  }) {
    id
    currentVisitors
    crowdLevel
    lastUpdated
  }
}
```

## 📊 Common Queries

### Get All Restaurants
```graphql
query {
  getRestaurants(limit: 10) {
    id
    name
    cuisineType
    rating {
      average
      count
    }
    crowdLevel
  }
}
```

### Search Restaurants
```graphql
query {
  searchRestaurants(keyword: "pizza", limit: 10) {
    id
    name
    description
    cuisineType
  }
}
```

### Get Nearby Restaurants
```graphql
query {
  getNearbyRestaurants(
    location: {
      lat: 40.7128
      lng: -74.0060
    }
    radius: 5
    limit: 10
  ) {
    id
    name
    address
    rating {
      average
    }
  }
}
```

### Get Restaurant Details
```graphql
query {
  getRestaurantById(id: "RESTAURANT_ID") {
    id
    name
    description
    cuisineType
    address
    rating {
      average
      count
    }
    crowdLevel
    openingHours {
      day
      open
      close
      isClosed
    }
    menuItems {
      id
      name
      price
      category
    }
    reviews {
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

### Get Analytics (Admin Only)
```graphql
query {
  getAnalytics {
    totalRestaurants
    totalUsers
    averageRatings
    mostVisitedRestaurants {
      restaurant {
        id
        name
      }
      visitCount
      averageRating
      reviewCount
    }
    crowdTrends {
      restaurant {
        id
        name
      }
      crowdLevel
      currentVisitors
      lastUpdated
    }
  }
}
```

## 🔐 Authentication

For authenticated queries/mutations, add this header in GraphQL Playground:

**HTTP Headers:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- For MongoDB Atlas, whitelist your IP address

### JWT Token Errors
- Token may be expired (default: 7 days)
- Ensure `JWT_SECRET` is set in `.env`
- Check Authorization header format: `Bearer <token>`

### Port Already in Use
- Change `PORT` in `.env`
- Or kill the process using port 4000

## 📝 Next Steps

1. Integrate with Next.js frontend
2. Add image upload functionality
3. Implement WebSocket for real-time crowd updates
4. Add rate limiting
5. Set up production environment variables
6. Configure CORS for your frontend domain
