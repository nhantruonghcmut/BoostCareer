import React from "react";

export default function JobSearchPagination({
  activePage,
  totalWorksPages,
  onPrevious,
  onNext,
  onPageChange,
}) {
  return (
    <nav className="d-flex justify-content-center mt-4">
      <ul className="pagination pagination-sm">
        {/* Nút Previous/Trước */}
        <li
          className={`page-item ${
            activePage <= 1 ? "disabled" : ""
          }`}
        >
          <button
            className="page-link"
            onClick={onPrevious}
          >
            <i className="bi bi-chevron-left small"></i> Trước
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
                  className="page-link"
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
                <button className="page-link">...</button>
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
            className="page-link"
            onClick={onNext}
          >
            Tiếp <i className="bi bi-chevron-right small"></i>
          </button>
        </li>
      </ul>
    </nav>
  );
}
