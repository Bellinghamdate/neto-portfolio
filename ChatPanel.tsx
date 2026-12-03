// Lucian UX/UI Prompt #450 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#450
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import portrait from './duc-avatar.png';
import './chat.css';

export const messenger = 'https://m.me/tran.uc.86377';

export function ChatPanel({ open, onOpen, onClose, language, message }: {
  open: boolean;
  onOpen: (button: HTMLButtonElement) => void;
  onClose: () => void;
  language: 'vi' | 'en';
  message: string;
}) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const vi = language === 'vi';
  const title = vi ? 'Trò chuyện với NETO' : 'Chat with NETO';
  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
  }, [open]);

  return <div className={'u450' + (open ? ' is-open' : '')}>
    <div className="u450-fab">
      <button type="button" className="u450-open" aria-label={title} aria-expanded={open}
        aria-controls="neto-chat" tabIndex={open ? -1 : 0} onClick={e => onOpen(e.currentTarget)}>
        <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3.5c5.8 0 10.5 3.9 10.5 8.8s-4.7 8.8-10.5 8.8c-1.2 0-2.4-.2-3.5-.5L4.6 22.4l1.3-4.3C4 16.5 2.5 14.5 2.5 12.3 2.5 7.4 7.2 3.5 13 3.5z"/>{[8.6,13,17.4].map(x => <circle key={x} cx={x} cy="12.4" r="1.4"/>)}</svg>
      </button>
      <section id="neto-chat" role="dialog" aria-label={title} aria-hidden={!open} className="u450-p"
        onKeyDown={e => { if (e.key === 'Escape') onClose(); }}>
        <div className="u450-hd"><img src={portrait} alt=""/><div><b>NETO</b><span>Trần Văn Đức</span></div>
          <button ref={closeButton} type="button" className="u450-x" tabIndex={open ? 0 : -1} onClick={onClose}
            aria-label={vi ? 'Đóng khung chat' : 'Close chat'}><X aria-hidden/></button>
        </div>
        <div className="u450-msgs"><p className="u450-bb">{vi ? 'Chào bạn, mình là Đức! Bạn muốn hỏi gì về dự án của mình?' : 'Hey, I’m Đức! What would you like to know about my projects?'}</p></div>
        <a className="u450-link" href={messenger} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>{message}</a>
      </section>
    </div>
  </div>;
}
