import { GraphQLScalarType } from 'graphql';
import { GraphQLResolvers } from '../types';
import { authResolvers } from './auth.resolver';
import { userResolvers } from './user.resolver';
import { restaurantResolvers } from './restaurant.resolver';
import { menuResolvers } from './menu.resolver';
import { reviewResolvers } from './review.resolver';
import { crowdResolvers } from './crowd.resolver';
import { analyticsResolvers } from './analytics.resolver';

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
    ...analyticsResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
    ...userResolvers.Mutation,
    ...restaurantResolvers.Mutation,
    ...menuResolvers.Mutation,
    ...reviewResolvers.Mutation,
    ...crowdResolvers.Mutation,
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
      return CrowdData.findOne({ restaurantId: parent._id });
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
    restaurant: async (parent: any) => {
      await parent.populate('restaurantId');
      return parent.restaurantId;
    },
  },
  Review: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    user: async (parent: any) => {
      await parent.populate('userId');
      return parent.userId;
    },
    restaurant: async (parent: any) => {
      await parent.populate('restaurantId');
      return parent.restaurantId;
    },
  },
  CrowdData: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    restaurant: async (parent: any) => {
      await parent.populate('restaurantId');
      return parent.restaurantId;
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
};
