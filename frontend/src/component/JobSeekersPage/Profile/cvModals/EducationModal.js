import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function EducationModal({
  handleAddEducation,
  education,
  setEducation,
  handleBlurEducation,
  errorsEducation,
  edu,
  validEducation,
}) {
  return (
    <BootstrapModal id="addEducation" title="Thêm học vấn" onSubmit={handleAddEducation}>
      <div className="modal-body">
        <div className="row mb-3">
          <div className="col-md-7">
            <label htmlFor="major" className="form-label">
              Chuyên ngành
            </label>
            <input
              value={education.major}
              type="text"
              className="form-control"
              id="major"
              name="major"
              placeholder="Nhập chuyên ngành"
              onChange={(e) => {
                setEducation({ ...education, major: e.target.value });
              }}
              onBlur={handleBlurEducation}
            />
            {errorsEducation.major && (
              <div className="alert alert-danger mt-2">
                {errorsEducation.major}
              </div>
            )}
          </div>
          <div className="col-md-5">
            <label htmlFor="school" className="form-label">
              Trường
            </label>
            <input
              value={education.school}
              type="text"
              className="form-control"
              id="school"
              name="school"
              placeholder="Nhập Trường Đại học"
              onChange={(e) => {
                setEducation({ ...education, school: e.target.value });
              }}
              onBlur={handleBlurEducation}
            />
            {errorsEducation.school && (
              <div className="alert alert-danger mt-2">
                {errorsEducation.school}
              </div>
            )}
          </div>
        </div>
        <div className="row">
          <div className="col-md-4">
            <label htmlFor="field" className="form-label">
              Cấp bậc
            </label>
            <select
              value={education.education_id}
              className="form-select"
              id="field"
              onChange={(e) => {
                setEducation({
                  ...education,
                  education_id: e.target.value,
                });
              }}
            >
              {edu?.map((option, index) => (
                <option value={option.education_id} key={index}>
                  {option.education_title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4 mb-3">
            <label htmlFor="from_" className="form-label">
              Từ
            </label>
            <input
              value={education.from_}
              type="date"
              className="form-control"
              id="from_"
              name="from_"
              placeholder="Nhập năm bắt đầu"
              min="1960"
              onChange={(e) => {
                setEducation({
                  ...education,
                  from_: e.target.value,
                });
                handleBlurEducation(e);
              }}
              onBlur={handleBlurEducation}
            />
          </div>
          <div className="col-md-4 mb-3">
            <label htmlFor="to_" className="form-label">
              Đến
            </label>
            <input
              value={education.to_}
              type="date"
              className="form-control"
              id="to_"
              name="to_"
              placeholder="Nhập năm kết thúc"
              min="1960"
              onChange={(e) => {
                setEducation({ ...education, to_: e.target.value });
                handleBlurEducation(e);
              }}
              onBlur={handleBlurEducation}
            />
          </div>
          {(errorsEducation.from_ && (
            <div className="d-flex">
              <div className="col alert alert-danger mt-2">
                {errorsEducation.from_}
              </div>
            </div>
          )) ||
            (errorsEducation.to_ && (
              <div className="d-flex">
                <div className="col alert alert-danger mt-2">
                  {errorsEducation.to_}
                </div>
              </div>
            ))}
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
          // onClick={handleAddEducation}
          data-bs-dismiss="modal"
          aria-label="Close"
          disabled={!validEducation}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
