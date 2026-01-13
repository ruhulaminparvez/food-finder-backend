import Joi from 'joi';

export const validateRegisterInput = (data: any) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('USER', 'ADMIN').optional(),
  });

  return schema.validate(data);
};

export const validateLoginInput = (data: any) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });

  return schema.validate(data);
};

export const validateCreateRestaurantInput = (data: any) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().min(10).max(1000).required(),
    cuisineType: Joi.string().min(2).max(50).required(),
    location: Joi.object({
      lat: Joi.number().min(-90).max(90).required(),
      lng: Joi.number().min(-180).max(180).required(),
    }).required(),
    address: Joi.string().min(5).max(200).required(),
    openingHours: Joi.array().items(
      Joi.object({
        day: Joi.string().valid('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday').required(),
        open: Joi.string().pattern(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/).required(),
        close: Joi.string().pattern(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/).required(),
        isClosed: Joi.boolean().optional(),
      })
    ).min(1).required(),
    images: Joi.array().items(Joi.string().uri()).optional(),
  });

  return schema.validate(data);
};

export const validateCreateReviewInput = (data: any) => {
  const schema = Joi.object({
    restaurantId: Joi.string().required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().max(1000).optional().allow(''),
  });

  return schema.validate(data);
};
