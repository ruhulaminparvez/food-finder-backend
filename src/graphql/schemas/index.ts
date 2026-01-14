import { gql } from 'graphql-tag';

export const typeDefs = gql`
  scalar Date

  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    preferences: UserPreferences!
    favoriteRestaurants: [Restaurant!]!
    location: Location!
    createdAt: Date!
  }

  type UserPreferences {
    cuisine: [String!]!
    priceRange: PriceRange!
    maxDistance: Float!
  }

  type PriceRange {
    min: Float!
    max: Float!
  }

  type Location {
    lat: Float!
    lng: Float!
  }

  type Restaurant {
    id: ID!
    name: String!
    description: String!
    cuisineType: String!
    location: Location!
    address: String!
    rating: Rating!
    crowdLevel: CrowdLevel!
    openingHours: [OpeningHours!]!
    images: [String!]!
    ownerId: ID!
    owner: User
    menuItems: [Menu!]!
    reviews: [Review!]!
    crowdData: CrowdData
    createdAt: Date!
    updatedAt: Date!
  }

  type Rating {
    average: Float!
    count: Int!
  }

  type OpeningHours {
    day: String!
    open: String!
    close: String!
    isClosed: Boolean!
  }

  type Menu {
    id: ID!
    restaurantId: ID!
    restaurant: Restaurant
    name: String!
    description: String
    price: Float!
    category: String!
    image: String!
    createdAt: Date!
    updatedAt: Date!
  }

  type Review {
    id: ID!
    userId: ID!
    user: User
    restaurantId: ID!
    restaurant: Restaurant
    rating: Int!
    comment: String
    createdAt: Date!
    updatedAt: Date!
  }

  type CrowdData {
    id: ID!
    restaurantId: ID!
    restaurant: Restaurant
    currentVisitors: Int!
    crowdLevel: CrowdLevel!
    lastUpdated: Date!
  }

  type CartItem {
    menuItemId: ID!
    menuItem: Menu
    quantity: Int!
    price: Float!
    name: String!
  }

  type Cart {
    id: ID!
    userId: ID!
    user: User
    restaurantId: ID!
    restaurant: Restaurant
    items: [CartItem!]!
    totalAmount: Float!
    createdAt: Date!
    updatedAt: Date!
  }

  type OrderItem {
    menuItemId: ID!
    menuItem: Menu
    quantity: Int!
    price: Float!
    name: String!
  }

  type Order {
    id: ID!
    userId: ID!
    user: User
    restaurantId: ID!
    restaurant: Restaurant
    items: [OrderItem!]!
    totalAmount: Float!
    status: OrderStatus!
    deliveryAddress: String
    deliveryLocation: Location
    specialInstructions: String
    createdAt: Date!
    updatedAt: Date!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type RecommendationResult {
    restaurant: Restaurant!
    score: Float!
    reasons: [String!]!
  }

  enum UserRole {
    USER
    ADMIN
  }

  enum CrowdLevel {
    LOW
    MEDIUM
    HIGH
  }

  enum OrderStatus {
    PENDING
    CONFIRMED
    PREPARING
    READY
    COMPLETED
    CANCELLED
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
    role: UserRole
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input UpdatePreferencesInput {
    cuisine: [String!]
    priceRange: PriceRangeInput
    maxDistance: Float
  }

  input PriceRangeInput {
    min: Float!
    max: Float!
  }

  input LocationInput {
    lat: Float!
    lng: Float!
  }

  input RestaurantFilter {
    cuisine: String
    minRating: Float
    maxDistance: Float
    location: LocationInput
    crowdLevel: CrowdLevel
    priceRange: PriceRangeInput
  }

  input CreateRestaurantInput {
    name: String!
    description: String!
    cuisineType: String!
    location: LocationInput!
    address: String!
    openingHours: [OpeningHoursInput!]!
    images: [String!]
  }

  input OpeningHoursInput {
    day: String!
    open: String!
    close: String!
    isClosed: Boolean
  }

  input UpdateRestaurantInput {
    name: String
    description: String
    cuisineType: String
    location: LocationInput
    address: String
    openingHours: [OpeningHoursInput!]
    images: [String!]
    crowdLevel: CrowdLevel
  }

  input CreateMenuInput {
    restaurantId: ID!
    name: String!
    description: String
    price: Float!
    category: String!
    image: String
  }

  input UpdateMenuInput {
    name: String
    description: String
    price: Float
    category: String
    image: String
  }

  input CreateReviewInput {
    restaurantId: ID!
    rating: Int!
    comment: String
  }

  input UpdateCrowdDataInput {
    restaurantId: ID!
    currentVisitors: Int!
    crowdLevel: CrowdLevel!
  }

  input CreateOrderInput {
    restaurantId: ID!
    deliveryAddress: String
    deliveryLocation: LocationInput
    specialInstructions: String
  }

  type Query {
    # User Queries
    me: User
    getUserFavorites: [Restaurant!]!
    getUserRecommendations(limit: Int): [RecommendationResult!]!

    # Restaurant Queries
    getRestaurants(filter: RestaurantFilter, limit: Int, offset: Int): [Restaurant!]!
    getRestaurantById(id: ID!): Restaurant
    searchRestaurants(keyword: String!, limit: Int, offset: Int): [Restaurant!]!
    getNearbyRestaurants(location: LocationInput!, radius: Float!, limit: Int): [Restaurant!]!
    getLiveCrowdData(restaurantId: ID!): CrowdData

    # Menu Queries
    getMenuByRestaurant(restaurantId: ID!): [Menu!]!

    # Review Queries
    getReviewsByRestaurant(restaurantId: ID!, limit: Int, offset: Int): [Review!]!

    # Cart Queries
    getCart(restaurantId: ID!): Cart
    getUserCarts: [Cart!]!

    # Order Queries
    getOrderById(orderId: ID!): Order
    getUserOrders(limit: Int, offset: Int): [Order!]!
    getRestaurantOrders(restaurantId: ID!, status: OrderStatus, limit: Int, offset: Int): [Order!]!

    # Admin Analytics
    getAnalytics: Analytics
  }

  type Analytics {
    totalRestaurants: Int!
    totalUsers: Int!
    mostVisitedRestaurants: [RestaurantStats!]!
    averageRatings: Float!
    crowdTrends: [CrowdTrend!]!
    totalOrders: Int!
    ordersByStatus: OrderStatusCount!
    totalRevenue: Float!
    ordersByDate: [OrderDateStat!]!
    recentOrders: [Order!]!
  }

  type OrderStatusCount {
    pending: Int!
    confirmed: Int!
    preparing: Int!
    ready: Int!
    completed: Int!
    cancelled: Int!
  }

  type OrderDateStat {
    date: String!
    count: Int!
    revenue: Float!
  }

  type RestaurantStats {
    restaurant: Restaurant!
    visitCount: Int!
    averageRating: Float!
    reviewCount: Int!
  }

  type CrowdTrend {
    restaurant: Restaurant!
    crowdLevel: CrowdLevel!
    currentVisitors: Int!
    lastUpdated: Date!
  }

  type Mutation {
    # Auth Mutations
    registerUser(input: RegisterInput!): AuthPayload!
    loginUser(input: LoginInput!): AuthPayload!

    # User Mutations
    updatePreferences(input: UpdatePreferencesInput!): User!
    updateLocation(location: LocationInput!): User!
    addFavoriteRestaurant(restaurantId: ID!): User!
    removeFavoriteRestaurant(restaurantId: ID!): User!
    addReview(input: CreateReviewInput!): Review!

    # Cart Mutations
    addToCart(restaurantId: ID!, menuItemId: ID!, quantity: Int): Cart!
    updateCartItem(restaurantId: ID!, menuItemId: ID!, quantity: Int!): Cart!
    removeFromCart(restaurantId: ID!, menuItemId: ID!): Cart!
    clearCart(restaurantId: ID!): Boolean!

    # Order Mutations
    createOrder(input: CreateOrderInput!): Order!
    updateOrderStatus(orderId: ID!, status: OrderStatus!): Order!
    cancelOrder(orderId: ID!): Order!

    # Admin Mutations
    createRestaurant(input: CreateRestaurantInput!): Restaurant!
    updateRestaurant(id: ID!, input: UpdateRestaurantInput!): Restaurant!
    deleteRestaurant(id: ID!): Boolean!
    addMenuItem(input: CreateMenuInput!): Menu!
    updateMenuItem(id: ID!, input: UpdateMenuInput!): Menu!
    deleteMenuItem(id: ID!): Boolean!
    updateCrowdData(input: UpdateCrowdDataInput!): CrowdData!
  }
`;
