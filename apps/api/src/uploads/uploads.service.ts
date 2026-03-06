import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_PUBLIC_BUCKET = 'pulse_public_dev';
const DEFAULT_PRIVATE_BUCKET = 'pulse_private_dev';

@Injectable()
export class UploadsService {
  private supabase: SupabaseClient;

  constructor(private readonly configService: ConfigService) {
    const supabaseUrl = this.configService.getOrThrow<string>('SUPABASE_URL');
    const supabaseServiceKey = this.configService.getOrThrow<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    );

    this.supabase = createClient(supabaseUrl, supabaseServiceKey);
  }

  async uploadImage(params: {
    buffer: Buffer;
    mime: string;
    filename: string;
    path?: string;
  }) {
    return this.uploadPublicFile({
      buffer: params.buffer,
      mime: params.mime,
      filename: params.filename,
      pathPrefix: params.path || 'images',
    });
  }

  async uploadPublicDocument(params: {
    buffer: Buffer;
    mime: string;
    filename: string;
    pathPrefix?: string;
  }) {
    return this.uploadPublicFile({
      buffer: params.buffer,
      mime: params.mime,
      filename: params.filename,
      pathPrefix: params.pathPrefix || 'documents',
    });
  }

  private async uploadPublicFile(params: {
    buffer: Buffer;
    mime: string;
    filename: string;
    pathPrefix: string;
  }) {
    const bucket =
      this.configService.get<string>('SUPABASE_BUCKET') ||
      DEFAULT_PUBLIC_BUCKET;
    const ext = params.filename.split('.').pop() || 'bin';
    const path = `${params.pathPrefix}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(path, params.buffer, { contentType: params.mime, upsert: false });

    if (error) throw error;

    // Build a public URL (assumes bucket is public)
    const { data: publicData } = this.supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return { path, publicUrl: publicData.publicUrl };
  }

  async uploadPrivateReceipt(params: {
    buffer: Buffer;
    mime: string;
    filename: string;
    orderId: string;
  }) {
    return this.uploadPrivateFile({
      buffer: params.buffer,
      mime: params.mime,
      filename: params.filename,
      pathPrefix: `receipts/${params.orderId}`,
    });
  }

  async uploadPrivateDocument(params: {
    buffer: Buffer;
    mime: string;
    filename: string;
    pathPrefix?: string;
  }) {
    return this.uploadPrivateFile({
      buffer: params.buffer,
      mime: params.mime,
      filename: params.filename,
      pathPrefix: params.pathPrefix || 'documents',
    });
  }

  private async uploadPrivateFile(params: {
    buffer: Buffer;
    mime: string;
    filename: string;
    pathPrefix: string;
  }) {
    const bucket =
      this.configService.get<string>('SUPABASE_PRIVATE_BUCKET') ||
      DEFAULT_PRIVATE_BUCKET;
    const ext = params.filename.split('.').pop() || 'bin';
    const path = `${params.pathPrefix}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(path, params.buffer, { contentType: params.mime, upsert: false });

    if (error) throw error;

    return { path };
  }

  async createPrivateSignedUrl(path: string, expiresInSeconds = 600) {
    const bucket =
      this.configService.get<string>('SUPABASE_PRIVATE_BUCKET') ||
      DEFAULT_PRIVATE_BUCKET;
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresInSeconds);

    if (error) throw error;

    return { signedUrl: data.signedUrl };
  }
}
