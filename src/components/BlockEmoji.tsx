export function BlockEmoji({ src }: { src?: string }) {
  if (!src) return <span className="block-emoji" aria-hidden="true" />;
  return <img className="block-emoji" src={src} alt="" loading="lazy" decoding="async" draggable={false} />;
}
