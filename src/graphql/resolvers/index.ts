import { GraphQLScalarType } from 'graphql';
import { GraphQLResolvers } from '../types';
import { authResolvers } from './auth.resolver';
import { userResolvers } from './user.resolver';
import { restaurantResolvers } from './restaurant.resolver';
import { menuResolvers } from './menu.resolver';
import { reviewResolvers } from './review.resolver';
import { crowdResolvers } from './crowd.resolver';
import { analyticsResolvers } from './analytics.resolver';
import { cartResolvers, cartTypeResolvers } from './cart.resolver';
import { orderResolvers, orderTypeResolvers } from './order.resolver';

// Date scalar resolver
const DateScalar = new GraphQLScalarType({
  name: 'Date',
  description: 'Date custom scalar type',
  serialize(value: any) {
    return value instanceof Date ? value.toISOString() : value;
  },
  parseValue(value: any) {
    return new Date(value);
  },
  parseLiteral(ast: any) {
    if (ast.kind === 'StringValue') {
      return new Date(ast.value);
    }
    return null;
  },
});

export const resolvers: GraphQLResolvers = {
  Date: DateScalar,
  Query: {
    ...userResolvers.Query,
    ...restaurantResolvers.Query,
    ...menuResolvers.Query,
    ...reviewResolvers.Query,
    ...crowdResolvers.Query,
    ...cartResolvers.Query,
    ...orderResolvers.Query,
    ...analyticsResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
    ...userResolvers.Mutation,
    ...restaurantResolvers.Mutation,
    ...menuResolvers.Mutation,
    ...reviewResolvers.Mutation,
    ...crowdResolvers.Mutation,
    ...cartResolvers.Mutation,
    ...orderResolvers.Mutation,
  },
  Restaurant: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    ownerId: (parent: any) => {
      // Handle populated ownerId (full user object from populate)
      if (parent.ownerId && typeof parent.ownerId === 'object') {
        // Check if it's a populated Mongoose document or plain object
        if (parent.ownerId._id) {
          return parent.ownerId._id.toString();
        }
        // If it's an ObjectId directly
        if (parent.ownerId.toString && typeof parent.ownerId.toString === 'function') {
          return parent.ownerId.toString();
        }
      }
      // Handle ObjectId or string
      if (parent.ownerId) {
        if (typeof parent.ownerId === 'string') {
          return parent.ownerId;
        }
        if (parent.ownerId.toString && typeof parent.ownerId.toString === 'function') {
          return parent.ownerId.toString();
        }
      }
      return null;
    },
    owner: async (parent: any) => {
      // If already populated, return it
      if (parent.ownerId && typeof parent.ownerId === 'object' && parent.ownerId._id) {
        return parent.ownerId;
      }
      // Otherwise populate it
      if (parent.populate) {
        await parent.populate('ownerId');
        return parent.ownerId;
      }
      return null;
    },
    menuItems: async (parent: any) => {
      const { Menu } = await import('../../models/Menu');
      return Menu.find({ restaurantId: parent._id });
    },
    reviews: async (parent: any) => {
      const { Review } = await import('../../models/Review');
      return Review.find({ restaurantId: parent._id })
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
    },
    crowdData: async (parent: any) => {
      const { CrowdData } = await import('../../models/CrowdData');
      const mongoose = await import('mongoose');
      // Handle both Mongoose document and plain object formats
      const restaurantId = parent._id || parent.id;
      if (!restaurantId) return null;
      const objectId = new mongoose.Types.ObjectId(restaurantId.toString());
      return CrowdData.findOne({ restaurantId: objectId });
    },
    location: (parent: any) => {
      if (!parent.location) {
        return { lat: 0, lng: 0 };
      }
      // Handle both Mongoose document and plain object formats
      if (parent.location.coordinates && Array.isArray(parent.location.coordinates)) {
        return {
          lat: parent.location.coordinates[1],
          lng: parent.location.coordinates[0],
        };
      }
      // If already in {lat, lng} format, return as is
      if (parent.location.lat !== undefined && parent.location.lng !== undefined) {
        return {
          lat: parent.location.lat,
          lng: parent.location.lng,
        };
      }
      return { lat: 0, lng: 0 };
    },
  },
  Menu: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    name: (parent: any) => {
      // Ensure name is always a string, never null
      if (!parent || !parent.name) {
        return 'Unknown Item';
      }
      return parent.name;
    },
    restaurantId: (parent: any) => {
      // Handle populated restaurantId (full restaurant object from populate)
      if (parent.restaurantId && typeof parent.restaurantId === 'object') {
        // Check if it's a populated Mongoose document or plain object
        if (parent.restaurantId._id) {
          return parent.restaurantId._id.toString();
        }
        // If it's an ObjectId directly
        if (parent.restaurantId.toString && typeof parent.restaurantId.toString === 'function') {
          return parent.restaurantId.toString();
        }
      }
      // Handle ObjectId or string
      if (parent.restaurantId) {
        if (typeof parent.restaurantId === 'string') {
          return parent.restaurantId;
        }
        if (parent.restaurantId.toString && typeof parent.restaurantId.toString === 'function') {
          return parent.restaurantId.toString();
        }
      }
      return null;
    },
    restaurant: async (parent: any) => {
      // If already populated, return it
      if (parent.restaurantId && typeof parent.restaurantId === 'object' && parent.restaurantId._id) {
        return parent.restaurantId;
      }
      // Otherwise populate it
      if (parent.populate) {
        await parent.populate('restaurantId');
        return parent.restaurantId;
      }
      return null;
    },
  },
  Review: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    userId: (parent: any) => {
      // Handle populated userId (full user object from populate)
      if (parent.userId && typeof parent.userId === 'object') {
        // Check if it's a populated Mongoose document or plain object
        if (parent.userId._id) {
          return parent.userId._id.toString();
        }
        // If it's an ObjectId directly
        if (parent.userId.toString && typeof parent.userId.toString === 'function') {
          return parent.userId.toString();
        }
      }
      // Handle ObjectId or string
      if (parent.userId) {
        if (typeof parent.userId === 'string') {
          return parent.userId;
        }
        if (parent.userId.toString && typeof parent.userId.toString === 'function') {
          return parent.userId.toString();
        }
      }
      return null;
    },
    restaurantId: (parent: any) => {
      // Handle populated restaurantId (full restaurant object from populate)
      if (parent.restaurantId && typeof parent.restaurantId === 'object') {
        // Check if it's a populated Mongoose document or plain object
        if (parent.restaurantId._id) {
          return parent.restaurantId._id.toString();
        }
        // If it's an ObjectId directly
        if (parent.restaurantId.toString && typeof parent.restaurantId.toString === 'function') {
          return parent.restaurantId.toString();
        }
      }
      // Handle ObjectId or string
      if (parent.restaurantId) {
        if (typeof parent.restaurantId === 'string') {
          return parent.restaurantId;
        }
        if (parent.restaurantId.toString && typeof parent.restaurantId.toString === 'function') {
          return parent.restaurantId.toString();
        }
      }
      return null;
    },
    user: async (parent: any) => {
      // If already populated, return it
      if (parent.userId && typeof parent.userId === 'object' && parent.userId._id) {
        return parent.userId;
      }
      // Otherwise populate it
      if (parent.populate) {
        await parent.populate('userId');
        return parent.userId;
      }
      return null;
    },
    restaurant: async (parent: any) => {
      // If already populated, return it
      if (parent.restaurantId && typeof parent.restaurantId === 'object' && parent.restaurantId._id) {
        return parent.restaurantId;
      }
      // Otherwise populate it
      if (parent.populate) {
        await parent.populate('restaurantId');
        return parent.restaurantId;
      }
      return null;
    },
  },
  CrowdData: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    restaurantId: (parent: any) => {
      // Handle populated restaurantId (full restaurant object from populate)
      if (parent.restaurantId && typeof parent.restaurantId === 'object') {
        // Check if it's a populated Mongoose document or plain object
        if (parent.restaurantId._id) {
          return parent.restaurantId._id.toString();
        }
        // If it's an ObjectId directly
        if (parent.restaurantId.toString && typeof parent.restaurantId.toString === 'function') {
          return parent.restaurantId.toString();
        }
      }
      // Handle ObjectId or string
      if (parent.restaurantId) {
        if (typeof parent.restaurantId === 'string') {
          return parent.restaurantId;
        }
        if (parent.restaurantId.toString && typeof parent.restaurantId.toString === 'function') {
          return parent.restaurantId.toString();
        }
      }
      return null;
    },
    restaurant: async (parent: any) => {
      // If already populated, return it
      if (parent.restaurantId && typeof parent.restaurantId === 'object' && parent.restaurantId._id) {
        return parent.restaurantId;
      }
      // Otherwise populate it
      if (parent.populate) {
        await parent.populate('restaurantId');
        return parent.restaurantId;
      }
      return null;
    },
  },
  User: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    favoriteRestaurants: async (parent: any) => {
      await parent.populate('favoriteRestaurants');
      return parent.favoriteRestaurants;
    },
  },
  Cart: cartResolvers.Cart,
  CartItem: cartTypeResolvers.CartItem,
  Order: orderResolvers.Order,
  OrderItem: orderTypeResolvers.OrderItem,
  Menu: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    name: (parent: any) => {
      // Ensure name is always a string, never null
      if (!parent || !parent.name) {
        return 'Unknown Item';
      }
      return parent.name;
    },
    description: (parent: any) => {
      return parent.description || null;
    },
    price: (parent: any) => {
      return parent.price || 0;
    },
    category: (parent: any) => {
      return parent.category || 'Uncategorized';
    },
    image: (parent: any) => {
      return parent.image || '';
    },
  },
};
