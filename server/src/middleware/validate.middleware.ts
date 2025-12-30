import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult, ValidationChain } from 'express-validator';
import { ValidationError } from './error.middleware';

/**
 * Validation middleware factory
 * Validates request data and returns errors if validation fails
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    // Check for errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => {
        if ('msg' in err) {
          return err.msg;
        }
        return `${err.type} validation failed`;
      });
      throw new ValidationError(errorMessages.join(', '));
    }

    next();
  };
};

/**
 * Common validation rules
 */
export const validateRules = {
  // ObjectId validation
  objectId: (field: string = 'id') => {
    return param(field)
      .isMongoId()
      .withMessage(`${field} must be a valid MongoDB ObjectId`);
  },

  // Email validation
  email: (field: string = 'email') => {
    return body(field)
      .isEmail()
      .normalizeEmail()
      .withMessage(`${field} must be a valid email address`);
  },

  // Password validation
  password: (field: string = 'password', minLength: number = 8) => {
    return body(field)
      .isLength({ min: minLength })
      .withMessage(`${field} must be at least ${minLength} characters`)
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(`${field} must contain at least one uppercase letter, one lowercase letter, and one number`);
  },

  // String validation
  string: (field: string, minLength?: number, maxLength?: number) => {
    let rule = body(field)
      .trim()
      .notEmpty()
      .withMessage(`${field} is required`);

    if (minLength) {
      rule = rule.isLength({ min: minLength }).withMessage(`${field} must be at least ${minLength} characters`);
    }

    if (maxLength) {
      rule = rule.isLength({ max: maxLength }).withMessage(`${field} must not exceed ${maxLength} characters`);
    }

    return rule;
  },

  // Optional string
  optionalString: (field: string, maxLength?: number) => {
    let rule = body(field).optional().trim();

    if (maxLength) {
      rule = rule.isLength({ max: maxLength }).withMessage(`${field} must not exceed ${maxLength} characters`);
    }

    return rule;
  },

  // Number validation
  number: (field: string, min?: number, max?: number) => {
    let rule = body(field)
      .isNumeric()
      .withMessage(`${field} must be a number`);

    if (min !== undefined) {
      rule = rule.isInt({ min }).withMessage(`${field} must be at least ${min}`);
    }

    if (max !== undefined) {
      rule = rule.isInt({ max }).withMessage(`${field} must not exceed ${max}`);
    }

    return rule;
  },

  // Array validation
  array: (field: string, minLength?: number, maxLength?: number) => {
    let rule = body(field)
      .isArray()
      .withMessage(`${field} must be an array`);

    if (minLength) {
      rule = rule.isArray({ min: minLength }).withMessage(`${field} must contain at least ${minLength} items`);
    }

    if (maxLength) {
      rule = rule.isArray({ max: maxLength }).withMessage(`${field} must not contain more than ${maxLength} items`);
    }

    return rule;
  },

  // Boolean validation
  boolean: (field: string) => {
    return body(field)
      .isBoolean()
      .withMessage(`${field} must be a boolean`);
  },

  // URL validation
  url: (field: string) => {
    return body(field)
      .isURL()
      .withMessage(`${field} must be a valid URL`);
  },

  // Pagination validation
  pagination: () => {
    return [
      query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('page must be a positive integer')
        .toInt(),
      query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('limit must be between 1 and 100')
        .toInt(),
    ];
  },
};

export default validate;

