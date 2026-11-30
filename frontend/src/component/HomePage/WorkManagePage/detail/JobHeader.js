import ColorBar from "../../../_component/ui/colorbar.js";
import calculateDaysRemaining from "../../../../utils/calculateDaysRemaining.js";

const formatNumberVN = (number) => {
  if (!number) return "0";
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const formatSalary = (value) => {
  if (!value || value === 0) return "";
  // Nếu là triệu
  if (value >= 1000000) {
    return `${formatNumberVN(Math.floor(value / 1000000))} triệu`;
  }
  // Mặc định format
  return formatNumberVN(value);
};

export default function JobHeader({
  postDetail,
  isSignedIn,
  isJobseeker,
  loginModalId,
  applied,
  saved,
  onApply,
  onSave,
  onUnsave,
  aiScore,
  onOpenAnalysis,
  loadingAnalysis,
}) {
  const daysRemaining = calculateDaysRemaining(postDetail?.date_expi);

  return (
    <>
      <h4 className="card-title">{postDetail?.title}</h4>
      <p className="text-muted">
        <strong>
          {postDetail?.salary_min && postDetail?.salary_max
            ? `${formatSalary(postDetail.salary_min)} - ${formatSalary(postDetail.salary_max)} vnđ`
            : postDetail?.salary_min
            ? `Từ ${formatSalary(postDetail.salary_min)} vnđ`
            : postDetail?.salary_max
            ? `Lên đến ${formatSalary(postDetail.salary_max)} vnđ`
            : "Thỏa thuận"}
        </strong> &nbsp;&nbsp;
        <i className="bi bi-calendar-date-fill me-1"></i>
        {daysRemaining > 0 ? `Hết hạn trong ${daysRemaining} ngày` : "Hết hạn"}&nbsp;&nbsp;
        <i className="bi bi-people-fill me-1"></i>
        {postDetail?.views} lượt xem &nbsp;&nbsp;
        <i className="bi bi-geo-alt me-1"></i>
        {postDetail?.work_location_name}
      </p>
      <div className="row g-3 align-items-center mb-3">
        <div className="col-12 col-sm-6 d-flex gap-2">
          {isJobseeker ? (
            <>
              {applied ? (
                <button type="button" className="btn btn-danger flex-fill" disabled>
                  Đã ứng tuyển
                </button>
              ) : (
                <button type="button" className="btn btn-danger flex-fill" onClick={onApply}>
                  Ứng tuyển
                </button>
              )}
              {saved ? (
                <button type="button" className="btn btn-outline-danger flex-fill" onClick={onUnsave}>
                  Bỏ Lưu
                </button>
              ) : (
                <button type="button" className="btn btn-outline-secondary flex-fill" onClick={onSave}>
                  Lưu
                </button>
              )}
            </>
          ) : !isSignedIn ? (
            <>
              <button
                type="button"
                className="btn btn-danger flex-fill"
                data-bs-toggle="modal"
                data-bs-target={`#${loginModalId}`}
              >
                Ứng tuyển
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary flex-fill"
                data-bs-toggle="modal"
                data-bs-target={`#${loginModalId}`}
              >
                Lưu
              </button>
            </>
          ) : (
            <p className="text-muted small mb-0">
              Hãy đăng nhập với vai trò người tìm việc để lưu hoặc ứng tuyển.
            </p>
          )}
        </div>
        <div className="col-12 col-sm-6 text-sm-end">
          {isJobseeker ? (
            <ColorBar value={aiScore} handleOpenModal={onOpenAnalysis} isLoading={loadingAnalysis} />
          ) : !isSignedIn && (
            <>
              <small className="text-muted d-block mb-1">
                Đăng nhập để xem mức độ phù hợp của công việc với bạn.
              </small>
              <div className="text-center mt-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  data-bs-toggle="modal"
                  data-bs-target={`#${loginModalId}`}
                >
                  Đăng nhập để xem chi tiết AI phân tích
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
