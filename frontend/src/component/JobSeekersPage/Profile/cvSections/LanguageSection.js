import React from "react";

export default function LanguageSection({ listLanguage, onDelete }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <h5 className="fw-bold">Ngoại ngữ</h5>
      <span className="d-flex">
        {listLanguage &&
          listLanguage?.map((lang, index) => (
            <div key={index}>
              <span
                key={lang.language_id}
                className="badge bg-primary me-2 p-2 m-1"
                style={{ cursor: "pointer" }}
                data-bs-toggle="modal"
                data-bs-target="#confirmDeleteModal"
                onClick={() => onDelete(lang)}
              >
                {lang.metric_display} <span className="ms-1">&times;</span>
              </span>
            </div>
          ))}
      </span>

      <span
        className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
        data-bs-toggle="modal"
        data-bs-target="#addLanguage"
      >
        <i className="bi bi-plus-circle me-2"></i>
        <p>Thêm ngoại ngữ</p>
      </span>
    </div>
  );
}
