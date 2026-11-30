import React from "react";
import formatDateToDDMMYYYY from "../../../../utils/formatDate.js";

export default function EducationSection({ listEducation, onEdit, onDelete, onAdd }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <span className="">
        <h5 className="fw-bold">Học vấn</h5>
        {listEducation &&
          listEducation?.map((edu, index) => (
            <div
              className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
              key={index}
            >
              <div className="d-flex justify-content-between align-items-center rounded-2">
                <span className="col-md-3">{edu.major}</span>
                <span className="col-md-2">{edu.education_title}</span>
                <span className="col-md-3">{edu.school}</span>
                <span className="col-md-3">
                  {formatDateToDDMMYYYY(edu.from_)} đến{" "}
                  {formatDateToDDMMYYYY(edu.to_)}
                </span>
                <span className="text-primary text-decoration-none">
                  <i
                    className="bi bi-pencil-square me-2"
                    data-bs-toggle="modal"
                    data-bs-target="#addEducation"
                    onClick={() => onEdit(edu)}
                  ></i>
                  <i
                    className="bi bi-trash text-danger"
                    data-bs-toggle="modal"
                    data-bs-target="#confirmDeleteModal"
                    onClick={() => onDelete(edu)}
                  ></i>
                </span>
              </div>
            </div>
          ))}
      </span>

      <span
        className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
        data-bs-toggle="modal"
        data-bs-target="#addEducation"
        onClick={onAdd}
      >
        <i className="bi bi-plus-circle me-2"></i>
        <p>Thêm học vấn</p>
      </span>
    </div>
  );
}
