import React from "react";

export default function ProfileCompletionSection({ userInformation }) {
  return (
    <div
      className="container rounded-2 me-2 my-2 p-4 card shadow-sm"
      style={{ maxWidth: "90vw", margin: "0 auto" }}
    >
      <h5 className="fw-bold">Hoàn chỉnh hồ sơ</h5>
      <div className="d-flex justify-content-between align-items-center mt-3">
        <span
          className={
            userInformation?.percent_complete < 50
              ? "text-danger fw-bold"
              : "text-muted"
          }
        >
          Cơ bản
        </span>
        <span
          className={
            userInformation?.percent_complete >= 50 &&
            userInformation?.percent_complete < 80
              ? "text-danger fw-bold"
              : "text-muted"
          }
        >
          Trung bình
        </span>
        <span
          className={
            userInformation?.percent_complete >= 80 &&
            userInformation?.percent_complete < 99
              ? "text-danger fw-bold"
              : "text-muted"
          }
        >
          Tương đối hoàn chỉnh
        </span>
        <span
          className={
            userInformation?.percent_complete >= 99
              ? "text-danger fw-bold"
              : "text-muted"
          }
        >
          Hoàn chỉnh
        </span>
      </div>
      <div className="progress">
        <div
          className="progress-bar"
          role="progressbar"
          style={{ width: `${userInformation.percent_complete}%` }}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {userInformation?.percent_complete}%
        </div>
      </div>
    </div>
  );
}
