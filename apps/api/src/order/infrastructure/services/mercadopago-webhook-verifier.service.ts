import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class MercadoPagoWebhookVerifierService {
  private readonly logger = new Logger(MercadoPagoWebhookVerifierService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Verifies MercadoPago webhook signature
   * @param headers Request headers containing signature information
   * @param body Raw request body as string
   * @returns True if signature is valid, false otherwise
   */
  verifySignature(headers: Record<string, string>, body: string): boolean {
    try {
      // Extract signature information from headers
      const xSignature = headers['x-signature'];
      const xRequestId = headers['x-request-id'];

      if (!xSignature || !xRequestId) {
        this.logger.warn(
          'Missing required headers for signature verification',
          {
            hasXSignature: !!xSignature,
            hasXRequestId: !!xRequestId,
          },
        );
        return false;
      }

      // Parse x-signature header
      const signatureParts = this.parseSignatureHeader(xSignature);
      if (!signatureParts || !signatureParts.ts || !signatureParts.v1) {
        this.logger.warn('Invalid x-signature header format');
        return false;
      }

      const webhookSecret = this.configService.get<string>(
        'MERCADOPAGO_WEBHOOK_SECRET',
      );
      if (!webhookSecret) {
        this.logger.warn(
          'MERCADOPAGO_WEBHOOK_SECRET not configured, skipping signature verification',
        );
        // In development, we might want to skip verification
        const nodeEnv = this.configService.get<string>('NODE_ENV');
        return nodeEnv === 'development' || nodeEnv === 'local';
      }

      // Create the manifest string
      const manifest = `id:${xRequestId};request-id:${xRequestId};ts:${signatureParts.ts};`;

      // Generate expected signature
      const expectedSignature = this.generateHmacSignature(
        webhookSecret,
        manifest + body,
      );

      // Compare signatures
      const isValid = this.compareSignatures(
        signatureParts.v1,
        expectedSignature,
      );

      if (!isValid) {
        this.logger.warn('Webhook signature verification failed', {
          requestId: xRequestId,
          timestamp: signatureParts.ts,
        });
      } else {
        this.logger.debug('Webhook signature verified successfully', {
          requestId: xRequestId,
        });
      }

      return isValid;
    } catch (error) {
      this.logger.error('Error verifying webhook signature', error);
      return false;
    }
  }

  /**
   * Validates webhook timestamp to prevent replay attacks
   * @param timestamp Unix timestamp from signature
   * @param toleranceInSeconds Tolerance for timestamp validation (default: 300 seconds / 5 minutes)
   * @returns True if timestamp is within tolerance
   */
  validateTimestamp(
    timestamp: string,
    toleranceInSeconds: number = 300,
  ): boolean {
    try {
      const webhookTime = parseInt(timestamp, 10) * 1000; // Convert to milliseconds
      const currentTime = Date.now();
      const timeDiff = Math.abs(currentTime - webhookTime);

      const isValid = timeDiff <= toleranceInSeconds * 1000;

      if (!isValid) {
        this.logger.warn('Webhook timestamp outside tolerance', {
          webhookTime: new Date(webhookTime).toISOString(),
          currentTime: new Date(currentTime).toISOString(),
          diffSeconds: Math.floor(timeDiff / 1000),
          toleranceSeconds: toleranceInSeconds,
        });
      }

      return isValid;
    } catch (error) {
      this.logger.error('Error validating webhook timestamp', error);
      return false;
    }
  }

  /**
   * Parses the x-signature header to extract timestamp and signature
   * Example: "ts=1704046800,v1=abc123def456..."
   */
  private parseSignatureHeader(
    xSignature: string,
  ): { ts: string; v1: string } | null {
    const parts = xSignature.split(',');
    const result: Partial<{ ts: string; v1: string }> = {};

    for (const part of parts) {
      const [key, value] = part.split('=');
      if (key && value) {
        if (key === 'ts' || key === 'v1') {
          result[key] = value;
        }
      }
    }

    return result.ts && result.v1 ? { ts: result.ts, v1: result.v1 } : null;
  }

  /**
   * Generates HMAC-SHA256 signature
   */
  private generateHmacSignature(secret: string, data: string): string {
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
  }

  /**
   * Safely compares two signatures to prevent timing attacks
   */
  private compareSignatures(signature1: string, signature2: string): boolean {
    if (signature1.length !== signature2.length) {
      return false;
    }

    return crypto.timingSafeEqual(
      Buffer.from(signature1, 'hex'),
      Buffer.from(signature2, 'hex'),
    );
  }
}
