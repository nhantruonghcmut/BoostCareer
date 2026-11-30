export default function ProfileDialog({ id, title, onUpdate, updating, disabled, children }) {
  return (
    <div className="modal fade" id={id} tabIndex={-1} aria-labelledby="modalTitle">
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="modalTitle">
              {title}
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            />
          </div>
          <div className="modal-body">{children}</div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              data-bs-dismiss="modal"
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onUpdate}
              disabled={disabled}
              data-bs-dismiss="modal"
              aria-label="Close"
            >
              {updating ? "Đang cập nhật..." : "Cập nhật"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
