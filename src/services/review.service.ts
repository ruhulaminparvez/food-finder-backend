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

    const mongoose = await import('mongoose');
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);

    // Check if user already reviewed this restaurant
    let review = await Review.findOne({ 
      userId: userObjectId, 
      restaurantId: restaurantObjectId 
    });

    if (review) {
      // Update existing review
      review.rating = rating;
      review.comment = comment || '';
      await review.save();
    } else {
      // Create new review
      review = new Review({
        userId: userObjectId,
        restaurantId: restaurantObjectId,
        rating,
        comment,
      });
      await review.save();
    }

    // Update restaurant rating
    await RestaurantService.updateRestaurantRating(restaurantId);

    return review.populate('userId', 'name email');
  }
}
