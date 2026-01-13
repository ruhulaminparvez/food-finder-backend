import { GraphQLResolveInfo } from 'graphql';
import { GraphQLContext } from './context';

export type GraphQLResolvers = {
  Query: any;
  Mutation: any;
  [key: string]: any;
};

export type ResolverFn<T = any> = (
  parent: any,
  args: T,
  context: GraphQLContext,
  info: GraphQLResolveInfo
) => any;
