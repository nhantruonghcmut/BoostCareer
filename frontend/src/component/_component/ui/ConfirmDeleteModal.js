import BootstrapModal from "./BootstrapModal";

export default function ConfirmDeleteModal({ id, onConfirm }) {
  return (
    <BootstrapModal
      id={id}
      title="Xác nhận xóa"
      dialogClassName="modal-dialog-centered modal-sm"
    >
      <div className=" modal-body justify-content-center align-items-center modal-dialog-centered">
        <button type="button" className="btn btn-secondary me-3" data-bs-dismiss="modal">
          Hủy
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
          data-bs-dismiss="modal"
          aria-label="Close"
        >
          Xác nhận
        </button>
      </div>
    </BootstrapModal>
  );
}
