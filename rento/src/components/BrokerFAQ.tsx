type FAQItem = { q: string; a: string };

type Props = {
  title: string;
  items: FAQItem[];
};

export function BrokerFAQ({ title, items }: Props) {
  return (
    <section>
      <h2 className="text-2xl font-semibold text-ink-900">{title}</h2>
      <div className="mt-6 divide-y divide-ink-100 overflow-hidden rounded-card border border-ink-100 bg-white shadow-soft">
        {items.map((item, i) => (
          <details key={item.q} className="group" {...(i === 0 ? { open: true } : {})}>
            <summary className="flex cursor-pointer items-start gap-3 px-5 py-4 text-left font-medium text-ink-900 hover:bg-ink-50">
              <span
                aria-hidden
                className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-45"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span className="flex-1">{item.q}</span>
            </summary>
            <div className="px-5 pb-5 pl-14 pt-0 text-sm text-ink-600">{item.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
