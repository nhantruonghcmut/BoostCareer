import React from "react";
import formatDateToDDMMYYYY from "../../../../utils/formatDate.js";

export default function ProjectSection({ listProject, onEdit, onDelete, onAdd }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <span className="">
        <h5 className="fw-bold">Dự án</h5>
        <p className="fst-italic">Mô tả dự án để thu hút nhà tuyển dụng</p>
        {listProject &&
          listProject?.map((pro, index) => (
            <div
              className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
              key={index}
            >
              <div className="d-flex justify-content-between align-items-center rounded-2">
                <span className="col-md-3">{pro.project_name}</span>
                <span className="col-md-3"></span>
                <span className="col-md-3">
                  {formatDateToDDMMYYYY(pro.project_from)} đến{" "}
                  {formatDateToDDMMYYYY(pro.project_to)}
                </span>
                <span className="text-primary text-decoration-none">
                  <i
                    className="bi bi-pencil-square me-2"
                    data-bs-toggle="modal"
                    data-bs-target="#addProject"
                    onClick={() => onEdit(pro)}
                  ></i>
                  <i
                    className="bi bi-trash text-danger"
                    data-bs-toggle="modal"
                    data-bs-target="#confirmDeleteModal"
                    onClick={() => onDelete(pro)}
                  ></i>
                </span>
              </div>
              <p>{pro.project_description}</p>
            </div>
          ))}
      </span>

      <span
        className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
        data-bs-toggle="modal"
        data-bs-target="#addProject"
        onClick={onAdd}
      >
        <i className="bi bi-plus-circle me-2"></i>
        <p>Thêm dự án</p>
      </span>
    </div>
  );
}
