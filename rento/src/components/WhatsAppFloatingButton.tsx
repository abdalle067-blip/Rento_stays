import type { Dictionary } from "@/i18n/dictionaries";

const PHONE = "+253770000000";

type Props = {
  dict: Dictionary;
};

export function WhatsAppFloatingButton({ dict }: Props) {
  const sanitized = PHONE.replace(/[^\d]/g, "");
  return (
    <a
      href={`https://wa.me/${sanitized}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dict.common.whatsappLabel}
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-card-hover transition hover:scale-105 hover:bg-[#1ebe57] sm:bottom-6 sm:right-6"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-7 w-7"
        fill="currentColor"
      >
        <path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.46 3.45 1.34 4.95L2 22l5.18-1.36A9.96 9.96 0 0012.04 22c5.52 0 10-4.48 10-10s-4.48-10-10-10zm0 18a8 8 0 01-4.07-1.11l-.29-.17-3.07.81.82-3-.19-.31A7.97 7.97 0 014.04 12a8 8 0 1116 0c0 4.41-3.59 8-8 8zm4.4-6c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1-.37-1.91-1.18-.71-.63-1.18-1.4-1.32-1.64-.14-.24-.02-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.41-.54-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.1.16 1.51.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/>
      </svg>
    </a>
  );
}
