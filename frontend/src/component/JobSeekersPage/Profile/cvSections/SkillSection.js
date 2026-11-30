import React from "react";

export default function SkillSection({ listSkill, onDelete }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <h5 className="fw-bold">Kỹ năng</h5>
      <span className="d-flex">
        {listSkill &&
          listSkill?.map((skl, index) => (
            <div key={index}>
              <span
                key={skl.tag_id}
                className="badge bg-primary me-2 p-2 m-1"
                style={{ cursor: "pointer" }}
                data-bs-toggle="modal"
                data-bs-target="#confirmDeleteModal"
                onClick={() => onDelete(skl)}
              >
                {skl.tags_content} <span className="ms-1">&times;</span>
              </span>
            </div>
          ))}
      </span>

      <span
        className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
        data-bs-toggle="modal"
        data-bs-target="#addSkill"
      >
        <i className="bi bi-plus-circle me-2"></i>
        <p>Thêm kỹ năng</p>
      </span>
    </div>
  );
}
