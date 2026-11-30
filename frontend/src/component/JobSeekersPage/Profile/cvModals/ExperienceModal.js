import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function ExperienceModal({
  handleAddExperience,
  experience,
  setExperience,
  handleBlurExperience,
  errorsExperience,
  validExperience,
}) {
  return (
    <BootstrapModal id="addExperience" title="Thêm kinh nghiệm" onSubmit={handleAddExperience}>
      <div className="modal-body">
        <div className="row mb-3">
          <div className="col-md-7">
            <label htmlFor="postTitle" className="form-label">
              Công việc
            </label>
            <input
              value={experience.exp_title || ""} // Thêm || "" để tránh lỗi undefined
              type="text"
              className="form-control"
              id="exp_title"
              name="exp_title"
              placeholder="Nhập công việc"
              onChange={(e) => {
                setExperience({
                  ...experience,
                  exp_title: e.target.value,
                });
              }}
              onBlur={handleBlurExperience}
            />
            {errorsExperience.exp_title && (
              <div className="alert alert-danger mt-2">
                {errorsExperience.exp_title}
              </div>
            )}
          </div>
          <div className="col-md-5">
            <label htmlFor="postTitle" className="form-label">
              Công ty
            </label>
            <input
              value={experience.exp_company}
              type="text"
              className="form-control"
              id="exp_company"
              name="exp_company"
              placeholder="Nhập công ty"
              onChange={(e) => {
                setExperience({
                  ...experience,
                  exp_company: e.target.value,
                });
              }}
              onBlur={handleBlurExperience}
            />
            {errorsExperience.exp_company && (
              <div className="alert alert-danger mt-2">
                {errorsExperience.exp_company}
              </div>
            )}
          </div>
        </div>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label htmlFor="startYear" className="form-label">
              Từ
            </label>
            <input
              value={experience.exp_from}
              type="date"
              min="1960"
              className="form-control"
              id="exp_from"
              name="exp_from"
              placeholder="Nhập năm bắt đầu"
              onChange={(e) => {
                setExperience({
                  ...experience,
                  exp_from: e.target.value,
                });
                handleBlurExperience(e);
              }}
              onBlur={handleBlurExperience}
            />
          </div>
          <div className="col-md-4 mb-3">
            <label htmlFor="endYear" className="form-label">
              Đến
            </label>
            <input
              value={experience.exp_to}
              type="date"
              min="1960"
              className="form-control"
              id="exp_to"
              name="exp_to"
              placeholder="Nhập năm kết thúc"
              onChange={(e) => {
                setExperience({
                  ...experience,
                  exp_to: e.target.value,
                });
                handleBlurExperience(e);
              }}
              onBlur={handleBlurExperience}
            />
          </div>
          {(errorsExperience.exp_from && (
            <div className="d-flex">
              <div className="col alert alert-danger mt-2">
                {errorsExperience.exp_from}
              </div>
            </div>
          )) ||
            (errorsExperience.exp_to && (
              <div className="d-flex">
                <div className="col alert alert-danger mt-2">
                  {errorsExperience.exp_to}
                </div>
              </div>
            ))}
        </div>

        <div className="mb-3">
          <label htmlFor="benefits" className="form-label">
            Mô tả
          </label>
          <textarea
            value={experience.exp_description}
            className="form-control"
            id="exp_description"
            name="exp_description"
            rows={4}
            placeholder="Nhập mô tả công việc"
            required
            onChange={(e) => {
              setExperience({
                ...experience,
                exp_description: e.target.value,
              });
            }}
            onBlur={handleBlurExperience}
          />
          {errorsExperience.exp_description && (
            <div className="alert alert-danger mt-2">
              {errorsExperience.exp_description}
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
          onClick={handleAddExperience}
          data-bs-dismiss="modal"
          aria-label="Close"
          disabled={!validExperience}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
