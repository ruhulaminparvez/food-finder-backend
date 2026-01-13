import { ResolverFn } from '../types';
import { AuthService } from '../../services/auth.service';

export const authResolvers = {
  Mutation: {
    registerUser: (async (_, { input }) => {
      const { name, email, password, role } = input;
      const userRole: 'USER' | 'ADMIN' = (role === 'ADMIN' ? 'ADMIN' : 'USER');
      const result = await AuthService.registerUser(name, email, password, userRole);
      return {
        token: result.token,
        user: result.user,
      };
    }) as ResolverFn<{ input: { name: string; email: string; password: string; role?: string } }>,

    loginUser: (async (_, { input }) => {
      const { email, password } = input;
      const result = await AuthService.loginUser(email, password);
      return {
        token: result.token,
        user: result.user,
      };
    }) as ResolverFn<{ input: { email: string; password: string } }>,
  },
};
