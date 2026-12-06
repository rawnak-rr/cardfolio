import { ImageResponse } from 'next/og';
import { profile } from '@/lib/data';
import { ogImageAlt, shareImageSize } from '@/lib/seo';

export const alt = ogImageAlt;
export const size = shareImageSize;
export const contentType = 'image/png';

// The card front, filling the square: orange, name and role bottom-left.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          width: '100%',
          height: '100%',
          padding: 40,
          background: '#cc5200',
          color: '#111111',
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1 }}>{profile.name}</div>
        <div style={{ marginTop: 10, fontSize: 28, color: 'rgba(17, 17, 17, 0.62)' }}>
          {profile.role}
        </div>
      </div>
    ),
    size,
  );
}
