import { useRef } from "react";
import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min.js";

export default function ProfileDialog({ id, title, onUpdate, updating, disabled, children }) {
  const dialog = useRef(null);
  const titleId = `${id}-title`;

  const handleUpdate = async () => {
    const element = dialog.current;
    if (await onUpdate() && element === dialog.current && element) {
      Modal.getInstance(element)?.hide();
    }
  };

  return (
    <div className="modal fade" id={id} ref={dialog} tabIndex={-1} aria-labelledby={titleId} aria-hidden="true">
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id={titleId}>
              {title}
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Đóng"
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
              onClick={handleUpdate}
              disabled={disabled}
            >
              {updating ? "Đang cập nhật..." : "Cập nhật"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
