import { Request, Response } from 'express';
import { verifyToken, extractTokenFromHeader } from '../utils/jwt';
import { User, IUser } from '../models/User';

export interface GraphQLContext {
  req: Request;
  res: Response;
  user?: IUser | null;
}

export const createContext = async ({
  req,
  res,
}: {
  req: Request;
  res: Response;
}): Promise<GraphQLContext> => {
  const token = extractTokenFromHeader(req.headers.authorization);

  let user: IUser | null = null;

  if (token) {
    try {
      const payload = verifyToken(token);
      user = await User.findById(payload.userId);
    } catch (error) {
      // Token is invalid or expired, but we don't throw here
      // Let resolvers handle authentication requirements
      user = null;
    }
  }

  return {
    req,
    res,
    user,
  };
};
