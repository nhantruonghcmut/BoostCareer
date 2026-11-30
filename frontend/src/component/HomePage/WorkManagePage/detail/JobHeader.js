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
  isJobseeker,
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
        {daysRemaining ? `Hết hạn trong ${daysRemaining} ngày` : "Hết hạn"}&nbsp;&nbsp;
        <i className="bi bi-people-fill me-1"></i>
        {postDetail?.views} lượt xem &nbsp;&nbsp;
        <i className="bi bi-geo-alt me-1"></i>
        {postDetail?.work_location_name}
      </p>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div style={{ width: "48%" }} className="d-flex">
          {isJobseeker ? (
            <>
              {applied ? (
                <button className="btn btn-danger flex-fill me-2" disabled>
                  Đã ứng tuyển
                </button>
              ) : (
                <button className="btn btn-danger flex-fill me-2" onClick={onApply}>
                  Ứng tuyển
                </button>
              )}
              {saved ? (
                <button className="btn btn-outline-danger flex-fill" onClick={onUnsave}>
                  Bỏ Lưu
                </button>
              ) : (
                <button className="btn btn-outline-secondary flex-fill" onClick={onSave}>
                  Lưu
                </button>
              )}
            </>
          ) : (
            <>
              <button
                className="btn btn-danger flex-fill me-2"
                data-bs-toggle="modal"
                data-bs-target="#LoginModal"
              >
                Ứng tuyển
              </button>
              <button
                className="btn btn-outline-secondary flex-fill"
                data-bs-toggle="modal"
                data-bs-target="#LoginModal"
              >
                Lưu
              </button>
            </>
          )}
        </div>
        <div style={{ width: "48%", textAlign: "right" }}>
          <ColorBar value={aiScore} handleOpenModal={onOpenAnalysis} isLoading={loadingAnalysis} />
        </div>
      </div>
    </>
  );
}
