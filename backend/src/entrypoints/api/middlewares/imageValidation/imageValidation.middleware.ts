import { Context, Next } from 'hono';

import { ImageValidationUtil, ImageValidationOptions, ProcessedImageInterface } from '../../utils/imageValidation.util';

export interface ImageValidationMiddlewareOptions extends ImageValidationOptions {
  fieldName?: string;
}

/**
 * Middleware to validate and process image uploads
 * Attaches the processed image to context variables
 */
export const imageValidationMiddleware = (options: ImageValidationMiddlewareOptions = {}) => {
  return async (c: Context, next: Next) => {
    const { fieldName = 'image', ...validationOptions } = options;

    // eslint-disable-next-line no-useless-catch
    try {
      // Get form data - assuming the route has proper form validation
      const body = await c.req.parseBody();
      const imageFile = body[fieldName] as File | undefined;

      // Validate and process the image
      const processedImage = await ImageValidationUtil.validateAndProcessImage(imageFile, validationOptions);

      // Attach processed image to context
      c.set('processedImage', processedImage);
      c.set('imageBuffer', processedImage.buffer);
      c.set('imageMimeType', processedImage.mimeType);
      c.set('imageExtension', processedImage.extension);

      await next();
    } catch (error) {
      // Re-throw validation errors for global error handler
      throw error;
    }
  };
};

/**
 * Helper to get processed image from context
 */
export const getProcessedImageFromContext = (c: Context): ProcessedImageInterface => {
  const processedImage = c.get('processedImage');
  if (!processedImage) {
    throw new Error('No processed image found in context. Make sure imageValidationMiddleware is used.');
  }
  return processedImage;
};

/**
 * Type-safe context extension for processed image
 */
declare module 'hono' {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  interface ContextVariableMap {
    processedImage: ProcessedImageInterface;
    imageBuffer: Buffer;
    imageMimeType: string;
    imageExtension: string;
  }
}
