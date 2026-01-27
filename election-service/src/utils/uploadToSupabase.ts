import { createClient, SupabaseClient } from '@supabase/supabase-js';

const BUCKET_NAME = process.env.SUPABASE_BUCKET_NAME || 'election-assets';

let supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL and SUPABASE_KEY environment variables are required for file uploads');
    }

    supabase = createClient(supabaseUrl, supabaseKey);
  }
  return supabase;
}

export async function uploadToSupabase(
  file: { buffer: Buffer; originalname: string; mimetype: string },
  folder: string
): Promise<string> {
  const client = getSupabaseClient();
  const fileName = `${folder}/${Date.now()}-${file.originalname}`;
  
  const { data, error } = await client.storage
    .from(BUCKET_NAME)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false
    });

  if (error) {
    throw new Error(`Failed to upload file: ${error.message}`);
  }

  const { data: publicUrl } = client.storage
    .from(BUCKET_NAME)
    .getPublicUrl(fileName);

  return publicUrl.publicUrl;
}

export default getSupabaseClient;
