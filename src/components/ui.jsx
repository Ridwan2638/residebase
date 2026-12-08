export const Card = ({ title, action, children }) => (
  <section className="rounded-xl bg-white p-4 tablet:p-5">
    {title && (
      <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
        <h2 className="text-base font-semibold tablet:text-lg tablet:font-medium">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const Pill = ({ children }) => (
  <span className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">{children}</span>
);

export const Field = ({ label, className = "", ...props }) => (
  <label className={`block text-sm ${className}`}>
    {label}
    <input {...props} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand" />
  </label>
);

export const PrimaryButton = ({ children, ...props }) => (
  <button {...props} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{children}</button>
);

export const TextArea = ({ label, className = "", ...props }) => (
  <label className={`block text-sm ${className}`}>
    {label}
    <textarea rows={4} {...props} className="mt-2 block w-full resize-none rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand" />
  </label>
);
