import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function CareerTargetModal({
  careerTarget,
  setCareerTarget,
  handleBlurCareerTarget,
  errorsCareerTarget,
  handleUpdateCarreerTarget,
  validCareerTarget,
}) {
  return (
    <BootstrapModal id="careerTarget" title="Mục tiêu nghề nghiệp">
      <div className="modal-body">
        <form>
          <div className="mb-3">
            <label htmlFor="benefits" className="form-label">
              Mục tiêu nghề nghiệp
            </label>
            <textarea
              type="text"
              className="form-control"
              id="careerTarget"
              name="careerTarget"
              rows={4}
              placeholder="Nhập mục tiêu nghề nghiệp"
              value={careerTarget.replace(/%00endl/g, "\n")}
              onChange={(e) => {
                setCareerTarget(e.target.value.replace(/\n/g, "%00endl"));
              }}
              onBlur={handleBlurCareerTarget}
            />
            {errorsCareerTarget.careerTarget && (
              <div className="alert alert-danger mt-2">
                {errorsCareerTarget.careerTarget}
              </div>
            )}
          </div>
        </form>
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
          type="button"
          className="btn btn-primary"
          data-bs-dismiss="modal"
          aria-label="Close"
          onClick={handleUpdateCarreerTarget}
          disabled={!validCareerTarget}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
