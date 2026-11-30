import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function ProjectModal({
  handleAddProject,
  project,
  setProject,
  handleBlurProject,
  errorsProject,
  validProject,
}) {
  return (
    <BootstrapModal id="addProject" title="Thêm dự án" onSubmit={handleAddProject}>
      <div className="modal-body">
        <div className="row mb-3">
          <div className="">
            <label htmlFor="project_name" className="form-label">
              Dự án
            </label>
            <input
              value={project.project_name}
              type="text"
              className="form-control"
              id="project_name"
              name="project_name"
              placeholder="Nhập dự án"
              onChange={(e) => {
                setProject({
                  ...project,
                  project_name: e.target.value,
                });
              }}
              onBlur={handleBlurProject}
            />
            {errorsProject.project_name && (
              <div className="alert alert-danger mt-2">
                {errorsProject.project_name}
              </div>
            )}
          </div>
        </div>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label htmlFor="project_from" className="form-label">
              Từ
            </label>
            <input
              value={project.project_from}
              type="date"
              className="form-control"
              id="project_from"
              name="project_from"
              placeholder="Nhập năm bắt đầu"
              onChange={(e) => {
                setProject({
                  ...project,
                  project_from: e.target.value,
                });
                handleBlurProject(e);
              }}
              onBlur={handleBlurProject}
            />
          </div>
          <div className="col-md-4 mb-3">
            <label htmlFor="project_to" className="form-label">
              Đến
            </label>
            <input
              value={project.project_to}
              type="date"
              className="form-control"
              id="project_to"
              name="project_to"
              placeholder="Nhập năm kết thúc"
              onChange={(e) => {
                setProject({
                  ...project,
                  project_to: e.target.value,
                });
                handleBlurProject(e);
              }}
              onBlur={handleBlurProject}
            />
          </div>
          {(errorsProject.project_from && (
            <div className="d-flex">
              <div className="col alert alert-danger mt-2">
                {errorsProject.project_from}
              </div>
            </div>
          )) ||
            (errorsProject.project_to && (
              <div className="d-flex">
                <div className="col alert alert-danger mt-2">
                  {errorsProject.project_to}
                </div>
              </div>
            ))}
        </div>

        <div className="mb-3">
          <label htmlFor="project_description" className="form-label">
            Mô tả
          </label>
          <textarea
            value={project.project_description}
            className="form-control"
            id="project_description"
            name="project_description"
            rows={4}
            placeholder="Nhập mô tả dự án"
            // defaultValue={""}
            onChange={(e) => {
              setProject({
                ...project,
                project_description: e.target.value,
              });
            }}
            onBlur={handleBlurProject}
          />
          {errorsProject.project_description && (
            <div className="alert alert-danger mt-2">
              {errorsProject.project_description}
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
          // onClick={handleAddProject}
          data-bs-dismiss="modal"
          aria-label="Close"
          disabled={!validProject}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
