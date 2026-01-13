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

    # Admin Analytics
    getAnalytics: Analytics
  }

  type Analytics {
    totalRestaurants: Int!
    totalUsers: Int!
    mostVisitedRestaurants: [RestaurantStats!]!
    averageRatings: Float!
    crowdTrends: [CrowdTrend!]!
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
