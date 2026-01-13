import { GraphQLContext } from '../graphql/context';

export const requireAuth = (context: GraphQLContext): void => {
  if (!context.user) {
    throw new Error('Authentication required');
  }
};

export const requireAdmin = (context: GraphQLContext): void => {
  requireAuth(context);
  if (context.user!.role !== 'ADMIN') {
    throw new Error('Admin access required');
  }
};
