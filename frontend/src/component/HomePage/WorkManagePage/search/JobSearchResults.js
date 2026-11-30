import React from "react";
import JobCard from "../../../_component/ui/JobCard.js";

const sortOptions = [
  { name: "Tin mới cập nhật", value: "date_post" },
  { name: "Tin được quan tâm nhất", value: "views" },
  { name: "Mức lương cao nhất", value: "salary_max" },
];

export default function JobSearchResults({
  pageSize,
  totalCount,
  sortBy,
  onSortChange,
  isLoading,
  processedJobs,
  handleSaveJob,
  handleRemoveSaveJob,
}) {
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="text-muted small">Hiển thị {Math.min(pageSize, totalCount)} trên tổng số {totalCount} kết quả</div>
        <select
          className="form-select form-select-sm w-auto"
          onChange={(e) => onSortChange(e.target.value)}
          value={sortBy || ""}
        >
          {sortOptions.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.name}
            </option>
          ))}
        </select>
      </div>
      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Đang tải danh sách việc làm...</p>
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
        processedJobs.map((job, index) => (
          <JobCard
            job={job}
            key={index}
            handleSaveJob={handleSaveJob}
            handleRemoveSaveJob={handleRemoveSaveJob}
          />
        ))
      )}
    </>
  );
}
