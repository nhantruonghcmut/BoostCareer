import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function CertificationModal({
  handleAddCertification,
  certification,
  setCertification,
  handleBlurCertification,
  errorsCertification,
  validCertification,
}) {
  return (
    <BootstrapModal id="addCer" title="Thêm chứng chỉ" onSubmit={handleAddCertification}>
      <div className="modal-body">
        <div className="mb-3">
          <label htmlFor="certifications" className="form-label">
            Chứng chỉ
          </label>
          <input
            value={certification?.certifications || ""}
            type="text"
            className="form-control"
            id="certifications"
            name="certifications"
            placeholder="Nhập chứng chỉ"
            onChange={(e) => {
              setCertification({
                ...certification,
                certifications: e.target.value,
              });
            }}
            onBlur={handleBlurCertification}
          />
          {errorsCertification.certifications && (
            <div className="alert alert-danger mt-2">
              {errorsCertification.certifications}
            </div>
          )}
        </div>

        <div className="mb-3 col-md-4">
          <label htmlFor="month_" className="form-label">
            Ngày cấp
          </label>
          <input
            value={certification.month_}
            type="date"
            className="form-control"
            id="month_"
            name="month_"
            placeholder="Nhập chứng chỉ"
            onChange={(e) => {
              setCertification({
                ...certification,
                month_: e.target.value,
              });
            }}
            onBlur={handleBlurCertification}
          />
          {errorsCertification.month_ && (
            <div className="alert alert-danger mt-2">
              {errorsCertification.month_}
            </div>
          )}
        </div>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-secondary"
          data-bs-dismiss="modal"
        >
          Hủy
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          data-bs-dismiss="modal"
          aria-label="Close"
          // onClick={handleAddCertification}
          onClick={handleAddCertification}
          disabled={!validCertification}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
