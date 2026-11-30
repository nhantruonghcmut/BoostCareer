import React from "react";

export default function CareerTargetSection({ userInformation }) {
  return (
    <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
      <span className="d-flex justify-content-between">
        <h5 className="fw-bold">Mục tiêu nghề nghiệp</h5>
        <i
          className="bi bi-pencil-square text-primary custom-hover"
          data-bs-toggle="modal"
          data-bs-target="#careerTarget"
        ></i>
      </span>

      <ul>
        {userInformation?.career_target
          ?.split("%00endl")
          ?.map((item, index) => item && <li key={index}>{item}</li>)}
      </ul>
    </div>
  );
}
