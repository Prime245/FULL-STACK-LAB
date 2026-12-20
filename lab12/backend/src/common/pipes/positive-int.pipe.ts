import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

/**
 * Step 4b of the NestJS request lifecycle: Route Parameter Pipe.
 * Ensures route IDs (e.g. /products/:id, /cart/items/:productId) are positive integers (>= 1).
 */
@Injectable()
export class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
      const field = metadata.data ?? 'id';
      throw new BadRequestException(
        `Parameter "${field}" must be a positive integer (received "${value}")`,
      );
    }
    return parsed;
  }
}
