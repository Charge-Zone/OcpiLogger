const METHOD_STYLES = {
  GET: 'text-method-get bg-method-get/10 border-method-get/30',
  POST: 'text-method-post bg-method-post/10 border-method-post/30',
  PUT: 'text-method-put bg-method-put/10 border-method-put/30',
  PATCH: 'text-method-patch bg-method-patch/10 border-method-patch/30',
  DELETE: 'text-method-delete bg-method-delete/10 border-method-delete/30',
};

export default function MethodBadge({ method }) {
  const style = METHOD_STYLES[method] || 'text-ink-secondary bg-bg-hover border-border';
  return (
    <span
      className={`badge font-mono border ${style}`}
      data-testid="method-badge"
    >
      {method || '—'}
    </span>
  );
}
