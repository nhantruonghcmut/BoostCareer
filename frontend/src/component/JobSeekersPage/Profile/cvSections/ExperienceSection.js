import React from "react";
import formatDateToDDMMYYYY from "../../../../utils/formatDate.js";

export default function ExperienceSection({ listExp, onEdit, onDelete, onAdd }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <span className="">
        <h5 className="fw-bold">Kinh nghiệm làm việc</h5>
        <p className="fst-italic">
          Mô tả kinh nghiệm làm việc của bạn càng chi tiết càng tốt
        </p>
        {listExp &&
          listExp?.map((exp, index) => (
            <div
              className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
              key={index}
            >
              <div className="d-flex justify-content-between align-items-center rounded-2">
                <span className="col-md-3">{exp.exp_title}</span>
                <span className="col-md-3">{exp.exp_company}</span>
                <span className="col-md-3">
                  {formatDateToDDMMYYYY(exp.exp_from)} đến{" "}
                  {formatDateToDDMMYYYY(exp.exp_to)}
                </span>

                <span className="text-primary text-decoration-none">
                  <i
                    className="bi bi-pencil-square me-2"
                    data-bs-toggle="modal"
                    data-bs-target="#addExperience"
                    onClick={() => onEdit(exp)}
                  ></i>
                  <i
                    className="bi bi-trash text-danger"
                    data-bs-toggle="modal"
                    data-bs-target="#confirmDeleteModal"
                    onClick={() => onDelete(exp)}
                  ></i>
                </span>
              </div>
              <p>{exp.exp_description}</p>
            </div>
          ))}
      </span>

      <span
        className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
        data-bs-toggle="modal"
        data-bs-target="#addExperience"
        onClick={onAdd}
      >
        <i className="bi bi-plus-circle me-2"></i>
        <p>Thêm kinh nghiệm làm việc</p>
      </span>
    </div>
  );
}
