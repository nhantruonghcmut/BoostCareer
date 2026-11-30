import React from "react";

export default function JobSearchPagination({
  activePage,
  totalWorksPages,
  onPrevious,
  onNext,
  onPageChange,
}) {
  if (totalWorksPages < 2) return null;

  return (
    <nav className="d-flex justify-content-center mt-4" aria-label="Trang kết quả việc làm">
      <ul className="pagination pagination-sm flex-wrap justify-content-center">
        {/* Nút Previous/Trước */}
        <li
          className={`page-item ${
            activePage <= 1 ? "disabled" : ""
          }`}
        >
          <button
            type="button"
            className="page-link"
            disabled={activePage <= 1}
            onClick={onPrevious}
          >
            <i className="bi bi-chevron-left small" aria-hidden="true"></i> Trước
          </button>
        </li>

        {/* Các nút số trang */}
        {[...Array(totalWorksPages)].map((_, index) => {
          const pageNumber = index + 1;

          // Hiển thị trang đầu, trang cuối và các trang xung quanh trang hiện tại
          if (
            pageNumber === 1 ||
            pageNumber === totalWorksPages ||
            (pageNumber >= activePage - 1 &&
              pageNumber <= activePage + 1)
          ) {
            return (
              <li
                key={pageNumber}
                className={`page-item ${
                  activePage === pageNumber ? "active" : ""
                }`}
              >
                <button
                  type="button"
                  className="page-link"
                  aria-current={activePage === pageNumber ? "page" : undefined}
                  onClick={() => onPageChange(pageNumber)}
                >
                  {pageNumber}
                </button>
              </li>
            );
          }

          // Hiển thị dấu "..." khi có khoảng cách giữa các trang
          if (
            (pageNumber === activePage - 2 && pageNumber > 1) ||
            (pageNumber === activePage + 2 &&
              pageNumber < totalWorksPages)
          ) {
            return (
              <li
                key={`ellipsis-${pageNumber}`}
                className="page-item disabled"
              >
                <span className="page-link" aria-hidden="true">...</span>
              </li>
            );
          }

          return null;
        })}

        {/* Nút Next/Tiếp */}
        <li
          className={`page-item ${
            activePage >= totalWorksPages ? "disabled" : ""
          }`}
        >
          <button
            type="button"
            className="page-link"
            disabled={activePage >= totalWorksPages}
            onClick={onNext}
          >
            Tiếp <i className="bi bi-chevron-right small" aria-hidden="true"></i>
          </button>
        </li>
      </ul>
    </nav>
  );
}
