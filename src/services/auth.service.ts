import { User, IUser } from '../models/User';
import { generateToken } from '../utils/jwt';
import { validateRegisterInput, validateLoginInput } from '../utils/validation';

export interface AuthResult {
  token: string;
  user: IUser;
}

export class AuthService {
  static async registerUser(
    name: string,
    email: string,
    password: string,
    role: 'USER' | 'ADMIN' = 'USER'
  ): Promise<AuthResult> {
    // Validate input
    const { error } = validateRegisterInput({ name, email, password, role });
    if (error) {
      throw new Error(error.details[0].message);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role,
    });

    await user.save();

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user,
    };
  }

  static async loginUser(email: string, password: string): Promise<AuthResult> {
    // Validate input
    const { error } = validateLoginInput({ email, password });
    if (error) {
      throw new Error(error.details[0].message);
    }

    // Find user and include password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user,
    };
  }

  static async getUserById(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  }
}
