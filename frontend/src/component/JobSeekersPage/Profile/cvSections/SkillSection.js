import React from "react";

export default function SkillSection({ listSkill, onDelete }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <h5 className="fw-bold">Kỹ năng</h5>
      <div className="d-flex flex-wrap">
        {listSkill &&
          listSkill?.map((skl) => (
            <div key={skl.tag_id}>
              <button
                type="button"
                className="badge bg-primary border-0 me-2 p-2 m-1"
                style={{ cursor: "pointer" }}
                data-bs-toggle="modal"
                data-bs-target="#confirmDeleteModal"
                onClick={() => onDelete(skl)}
                aria-label={`Xóa ${skl.tags_content}`}
              >
                {skl.tags_content} <span className="ms-1" aria-hidden="true">&times;</span>
              </button>
            </div>
          ))}
      </div>

      <button
        type="button"
        className="d-flex align-items-center align-self-start bg-transparent border-0 p-0 text-primary lh-lg fs-5 ms-5 mb-3 custom-hover-2"
        data-bs-toggle="modal"
        data-bs-target="#addSkill"
      >
        <i className="bi bi-plus-circle me-2" aria-hidden="true"></i>
        Thêm kỹ năng
      </button>
    </div>
  );
}
