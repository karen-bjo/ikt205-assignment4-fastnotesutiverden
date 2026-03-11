import {supabase} from './supabase';

async function uploadImage(uri: string, mimeType: string) {
  const fileExt = uri.split('.').pop()?.toLowerCase() ?? 'jpeg';
  const filePath = `${Date.now()}-${Math.random()}.${fileExt}`;

  const formData = new FormData();
  formData.append('file', {
    uri,
    name: filePath,
    type: mimeType ?? 'image/jpeg',
  } as any);

  const {error} = await supabase.storage.from('note-images').upload(filePath, formData, {
    contentType: mimeType ?? 'image/jpeg',
  });

  if (error) {
    return null;
  }

  const {data: {publicUrl}} = supabase.storage
    .from('note-images')
    .getPublicUrl(filePath);

  return publicUrl;
}

export {uploadImage};