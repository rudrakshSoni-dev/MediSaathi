/** Friendly empty state: icon, title, short text, optional action. */
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      {Icon && (
        <div className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Icon className="size-8" aria-hidden="true" />
        </div>
      )}
      <h2 className="text-xl font-bold">{title}</h2>
      {text && <p className="max-w-sm text-muted">{text}</p>}
      {action}
    </div>
  );
}
