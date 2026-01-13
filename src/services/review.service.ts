import { Review, IReview } from '../models/Review';
import { Restaurant } from '../models/Restaurant';
import { RestaurantService } from './restaurant.service';

export class ReviewService {
  static async getReviewsByRestaurant(
    restaurantId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<IReview[]> {
    const mongoose = await import('mongoose');
    const objectId = new mongoose.Types.ObjectId(restaurantId);
    return Review.find({ restaurantId: objectId })
      .populate('userId', 'name email')
      .populate('restaurantId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);
  }

  static async createReview(
    userId: string,
    restaurantId: string,
    rating: number,
    comment?: string
  ): Promise<IReview> {
    // Check if restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Check if user already reviewed this restaurant
    const existingReview = await Review.findOne({ userId, restaurantId });
    if (existingReview) {
      throw new Error('You have already reviewed this restaurant');
    }

    const review = new Review({
      userId,
      restaurantId,
      rating,
      comment,
    });

    await review.save();

    // Update restaurant rating
    await RestaurantService.updateRestaurantRating(restaurantId);

    return review.populate('userId', 'name email');
  }
}
