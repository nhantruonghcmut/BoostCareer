export default function BootstrapModal({
  id,
  title,
  onSubmit,
  dialogClassName = "modal-lg",
  children,
}) {
  const titleId = `${id}-title`;
  const content = (
    <div className="modal-content">
      <div className="modal-header">
        <h5 className="modal-title" id={titleId}>{title}</h5>
        <button
          type="button"
          className="btn-close"
          data-bs-dismiss="modal"
          aria-label="Close"
        />
      </div>
      {children}
    </div>
  );

  return (
    <div className="modal fade" id={id} tabIndex={-1} aria-labelledby={titleId}>
      <div className={`modal-dialog ${dialogClassName}`}>
        {onSubmit ? <form onSubmit={onSubmit}>{content}</form> : content}
      </div>
    </div>
  );
}
