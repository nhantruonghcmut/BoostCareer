import { format } from "date-fns";
import { NavLink } from "react-router-dom";

function JobFact({ icon, label, children }) {
  return (
    <div className="d-flex align-items-center mb-2">
      <i
        className={`fa ${icon} fa-lg text-primary me-3 mt-1 ms-2`}
        aria-hidden="true"
        style={{ width: 21.33 }}
      ></i>
      <div>
        <p className="mb-1 fw-bold">{label}</p>
        <p className="mb-0 text-muted">{children}</p>
      </div>
    </div>
  );
}

export default function JobInformation({ postDetail }) {
  return (
    <>
      <h5 className="mt-3">Mô tả công việc</h5>
      <ul className="list-unstyled">
        {postDetail?.describle
          ?.split("%00endl")
          .map((item, index) => item ? <li key={index} className="mb-2">{item}</li> : null)}
      </ul>

      <h5 className="mt-3">Thông tin việc làm</h5>
      <div className="row row-cols-1 row-cols-md-3 g-3">
        <JobFact icon="fa-calendar" label="Ngày đăng">
          {postDetail?.date_post
            ? format(postDetail.date_post, "dd/MM/yyyy")
            : "Chưa có thông tin"}
        </JobFact>
        <JobFact icon="fa-sitemap" label="Ngành nghề">
          {postDetail?.job_function_name || "Chưa có thông tin"}
        </JobFact>
        <JobFact icon="fa-briefcase" label="Lĩnh vực">
          {postDetail?.industry_name || "Chưa có thông tin"}
        </JobFact>
        <JobFact icon="fa-users" label="Số lượng">
          {postDetail?.quantity > 0 ? postDetail.quantity : "Chưa có thông tin"}
        </JobFact>
        <JobFact icon="fa-handshake-o" label="Kinh nghiệm">
          {postDetail?.require_experience > 0 ? postDetail.require_experience : "Không yêu cầu"}
        </JobFact>
        <JobFact icon="fa-graduation-cap" label="Trình độ học vấn">
          {postDetail?.education_title || "Không yêu cầu"}
        </JobFact>
        <JobFact icon="fa-hourglass" label="Giờ làm việc">
          {postDetail?.working_time || "Chưa có thông tin"}
        </JobFact>
        <JobFact icon="fa-user" label="Cấp bậc">
          {postDetail?.job_level_name || "Không yêu cầu"}
        </JobFact>
        <JobFact icon="fa-language" label="Ngôn ngữ">
          {postDetail?.languages?.length > 0
            ? postDetail.languages.map((item) => (
                <span key={item.language_id}>{item.language_name}{" "}</span>
              ))
            : "Không yêu cầu"}
        </JobFact>
        <JobFact icon="fa-venus-mars" label="Giới tính">
          {postDetail?.require_gender || "Không yêu cầu"}
        </JobFact>
        <JobFact icon="fa-heart" label="Tình trạng hôn nhân">
          {postDetail?.require_marital_status || "Không yêu cầu"}
        </JobFact>
        <JobFact icon="fa-clock-o" label="Loại hình làm việc">
          {postDetail?.working_type || "Chưa có thông tin"}
        </JobFact>
      </div>

      {postDetail?.more_requirements && (
        <>
          <h5 className="mt-3">Yêu cầu ứng viên</h5>
          <ul className="list-unstyled">
            {postDetail.more_requirements
              .split("%00endl")
              .map(
                (item, index) => item && <li key={index} className="mb-2">{item}</li>
              )}
          </ul>
        </>
      )}

      <h5 className="mt-3">Các phúc lợi dành cho bạn</h5>
      <div className="d-flex flex-column gap-3">
        {postDetail?.company_benefits?.map(
          (item, index) =>
            item && (
              <div
                key={index}
                className="card p-3 d-flex flex-row align-items-center gap-3"
              >
                <i
                  className={`fa ${item.benefit_icon} fa-lg text-primary me-3 mt-1`}
                  style={{ minWidth: "24px" }}
                ></i>
                <div>
                  <p className="fw-bold mb-1">{item.benefit_name}</p>
                  <p className="text-muted mb-0">
                    {item.benefit_value}
                  </p>
                </div>
              </div>
            )
        )}
      </div>

      <h5 className="mt-3">Địa điểm làm việc</h5>
      <p>
        <i className="fa fa-map-marker fa-lg text-primary me-3 mt-1 ms-2"></i>
        {postDetail?.address}
      </p>

      <h5 className="mt-3">Chứng chỉ: </h5>
      <div className="d-flex flex-column gap-3">
        {postDetail?.certification?.length > 0
          ? postDetail.certification
              ?.slice() // Create a copy of the array to avoid mutating the original
              .sort(
                (a, b) =>
                  a.certification.length - b.certification.length
              ) // Sort by name length (shortest first)
              .map((item, index) => (
                <div
                  key={index}
                  className="card p-3 d-flex flex-row align-items-center gap-3"
                >
                  {" "}
                  <i
                    className={`fa fa-book fa-lg text-primary me-3 mt-1`}
                    style={{ minWidth: "24px" }}
                  ></i>
                  <p className=" mb-1">{item.certification}</p>
                </div>
              ))
          : "Chưa có thông tin"}
      </div>

      <h5 className="mt-3">Từ khóa:</h5>
      <div>
        {postDetail?.job_skills?.length > 0
          ? postDetail.job_skills
              ?.slice() // Create a copy of the array to avoid mutating the original
              .sort(
                (a, b) => a.skill_name.length - b.skill_name.length
              ) // Sort by name length (shortest first)
              .map((item) => (
                <NavLink
                  key={item.skill_id}
                  to={`/post?skill_id=${item.skill_id}`}
                  className="badge bg-secondary me-2 mb-2 text-decoration-none skill-badge"
                >
                  {item.skill_name}
                </NavLink>
              ))
          : "Chưa có thông tin"}
      </div>
    </>
  );
}
