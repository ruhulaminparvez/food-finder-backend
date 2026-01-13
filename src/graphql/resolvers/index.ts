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
    owner: async (parent: any) => {
      await parent.populate('ownerId');
      return parent.ownerId;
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
      return {
        lat: parent.location.coordinates[1],
        lng: parent.location.coordinates[0],
      };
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
