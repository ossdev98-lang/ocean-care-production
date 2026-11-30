export default function WhatsAppIcon({ size = 20, strokeWidth = 2, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20l1-4.8a8.5 8.5 0 1 1 16.5-3.7Z" />
      <path d="M8.2 8.3c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7a.5.5 0 0 0 0 .6 8.2 8.2 0 0 0 2.4 2.4.5.5 0 0 0 .6 0l.7-.6c.2-.2.4-.2.6-.1l1.8.8c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.6.3-1.3.4-2 .2a10.5 10.5 0 0 1-4-2.5 10.5 10.5 0 0 1-2.5-4c-.2-.7-.1-1.4.2-2Z" />
    </svg>
  );
}
