import React from "react";
import JobCard from "../../../_component/ui/JobCard.js";

const sortOptions = [
  { name: "Tin mới cập nhật", value: "date_post" },
  { name: "Tin được quan tâm nhất", value: "views" },
  { name: "Mức lương cao nhất", value: "salary_max" },
];

export default function JobSearchResults({
  totalCount,
  sortBy,
  onSortChange,
  isLoading,
  isError,
  onRetry,
  loginModalId,
  processedJobs,
  handleSaveJob,
  handleRemoveSaveJob,
}) {
  return (
    <>
      <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
        {!isLoading && !isError && (
          <div className="text-muted small" role="status">
            Hiển thị {processedJobs.length} trên tổng số {totalCount} kết quả
          </div>
        )}
        <select
          className="form-select form-select-sm w-auto mw-100"
          aria-label="Sắp xếp việc làm"
          onChange={(e) => onSortChange(e.target.value)}
          value={sortBy || "date_post"}
        >
          {sortOptions.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.name}
            </option>
          ))}
        </select>
      </div>
      {isLoading ? (
        <div className="text-center py-5" role="status">
          <div className="spinner-border text-primary" aria-hidden="true" />
          <p className="mt-2">Đang tải danh sách việc làm...</p>
        </div>
      ) : isError ? (
        <div className="alert alert-danger" role="alert">
          Không thể tải danh sách việc làm.
          <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={onRetry}>
            Thử lại
          </button>
        </div>
      ) : processedJobs.length === 0 ? (
        <div className="alert alert-info">
          <div className="d-flex align-items-center">
            <i className="bi bi-info-circle me-2 fs-4"></i>
            <div>
              <h5 className="mb-1">Không tìm thấy kết quả nào</h5>
              <p className="mb-0">
                Không có công việc nào phù hợp với bộ lọc hiện tại.
                <br />Vui lòng thử với các tiêu chí tìm kiếm khác.
              </p>
            </div>
          </div>
        </div>
      ) : (
        processedJobs.map((job) => (
          <JobCard
            job={job}
            key={job.job_id}
            loginModalId={loginModalId}
            handleSaveJob={handleSaveJob}
            handleRemoveSaveJob={handleRemoveSaveJob}
          />
        ))
      )}
    </>
  );
}
