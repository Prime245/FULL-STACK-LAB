import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

/**
 * Step 4a of the NestJS request lifecycle: Global Input Sanitization Pipe.
 * Recursively trims leading/trailing whitespace on string fields in body and query payloads
 * before ValidationPipe runs DTO rules.
 */
@Injectable()
export class TrimStringsPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type !== 'body' && metadata.type !== 'query') {
      return value;
    }
    return this.trimRecursive(value);
  }

  private trimRecursive(val: unknown): unknown {
    if (typeof val === 'string') {
      return val.trim();
    }
    if (Array.isArray(val)) {
      return val.map((item) => this.trimRecursive(item));
    }
    if (val !== null && typeof val === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val)) {
        out[k] = this.trimRecursive(v);
      }
      return out;
    }
    return val;
  }
}
