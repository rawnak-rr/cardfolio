import { useRef, useState } from 'react';
import { profile } from '@/lib/data';

const COPIED_NOTICE_MS = 2000;

export function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copy = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setCopied(false), COPIED_NOTICE_MS);
  };

  return { copied, copy };
}
