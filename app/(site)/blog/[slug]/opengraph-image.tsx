import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { PostImage } from '@/lib/post-text';
import { getAllPosts, getPost } from '@/lib/posts';
import { shareImageSize } from '@/lib/seo';

type ImageProps = { params: { slug: string } };

export const size = shareImageSize;
export const contentType = 'image/png';
export const alt = 'A photo from the post';

// Prerender one image per post at build time, like the post pages themselves.
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

/** Pixel size from the file header (PNG IHDR or a JPEG SOF marker). */
function imageDimensions(bytes: Buffer) {
  if (bytes.readUInt32BE(0) === 0x89504e47) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  for (let offset = 2; offset < bytes.length; ) {
    const marker = bytes.readUInt16BE(offset);
    if (marker >= 0xffc0 && marker <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marker)) {
      return { width: bytes.readUInt16BE(offset + 7), height: bytes.readUInt16BE(offset + 5) };
    }
    offset += 2 + bytes.readUInt16BE(offset + 2);
  }
  throw new Error('Unsupported image format');
}

/**
 * Crops the photo to the square by hand: the renderer ignores objectPosition
 * and background positioning, so scale to cover and offset by focusY.
 */
async function croppedPhoto({ src, focusY }: PostImage) {
  const bytes = await readFile(path.join(process.cwd(), 'public', src));
  const { width, height } = imageDimensions(bytes);
  const scale = Math.max(size.width / width, size.height / height);
  const scaled = { width: width * scale, height: height * scale };
  const mime = bytes.readUInt32BE(0) === 0x89504e47 ? 'image/png' : 'image/jpeg';

  return (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      src={`data:${mime};base64,${bytes.toString('base64')}`}
      width={scaled.width}
      height={scaled.height}
      style={{
        position: 'absolute',
        left: (size.width - scaled.width) / 2,
        top: (size.height - scaled.height) * focusY,
      }}
    />
  );
}

export default async function Image({ params }: ImageProps) {
  const post = getPost(params.slug);
  if (!post) return new Response('Not found', { status: 404 });

  // The app shows the title as text beside the thumbnail, so the image is just the photo.
  return new ImageResponse(
    post.image ? (
      <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
        {await croppedPhoto(post.image)}
      </div>
    ) : (
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          width: '100%',
          height: '100%',
          padding: 40,
          background: '#161615',
          color: '#e8e6e1',
          fontSize: 44,
          lineHeight: 1.1,
        }}
      >
        {post.title}
      </div>
    ),
    size,
  );
}
