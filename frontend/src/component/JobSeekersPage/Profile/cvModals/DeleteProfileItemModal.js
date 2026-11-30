import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function DeleteProfileItemModal({ handleDeleteProfileItem }) {
  return (
    <BootstrapModal id="confirmDeleteModal" title="Xác nhận xóa" dialogClassName="modal-dialog-centered modal-sm">
      <div className=" modal-body justify-content-center align-items-center modal-dialog-centered">
        {/* Căn giữa hai nút */}
        <button
          type="button"
          className="btn btn-secondary me-3"
          data-bs-dismiss="modal"
        >
          Hủy
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleDeleteProfileItem}
          data-bs-dismiss="modal"
          aria-label="Close"
        >
          Xác nhận
        </button>
      </div>
    </BootstrapModal>
  );
}
