import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { PostImage } from '@/lib/post-text';
import { getPost, posts } from '@/lib/posts';
import { shareImageSize } from '@/lib/seo';

type ImageProps = { params: { slug: string } };

export const size = shareImageSize;
export const contentType = 'image/png';
export const alt = 'A photo from the post';

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

const PNG_SIGNATURE = 0x89504e47;
const JPEG_TABLE_MARKERS = [0xffc4, 0xffc8, 0xffcc];

function isPng(bytes: Buffer) {
  return bytes.readUInt32BE(0) === PNG_SIGNATURE;
}

function isJpegFrameHeader(marker: number) {
  return marker >= 0xffc0 && marker <= 0xffcf && !JPEG_TABLE_MARKERS.includes(marker);
}

function imageDimensions(bytes: Buffer) {
  if (isPng(bytes)) return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };

  for (let segment = 2; segment < bytes.length; segment += 2 + bytes.readUInt16BE(segment + 2)) {
    if (isJpegFrameHeader(bytes.readUInt16BE(segment))) {
      return { width: bytes.readUInt16BE(segment + 7), height: bytes.readUInt16BE(segment + 5) };
    }
  }
  throw new Error('Unsupported image format');
}

async function croppedPhoto({ src, focusY }: PostImage) {
  const bytes = await readFile(path.join(process.cwd(), 'public', src));
  const { width, height } = imageDimensions(bytes);
  const coverScale = Math.max(size.width / width, size.height / height);
  const scaled = { width: width * coverScale, height: height * coverScale };

  return (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      src={`data:image/${isPng(bytes) ? 'png' : 'jpeg'};base64,${bytes.toString('base64')}`}
      {...scaled}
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
