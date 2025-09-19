import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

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
    const bucket = this.configService.getOrThrow<string>('SUPABASE_BUCKET');
    const ext = params.filename.split('.').pop() || 'bin';
    const path = `${params.path || 'images'}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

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
}
