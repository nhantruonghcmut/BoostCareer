import { Card, ListGroup } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import CompanyHeader from "../../../_component/ui/CompanyHeader.js";

const formatNumberToTr = (number) => `${(number / 1e6).toFixed(0)} triệu vnđ`;

export default function JobSidebar({ postDetail, isLoadingRelatedJobs, relatedJobs }) {
  return (
    <div className="col-lg-4">
      <div className="card mb-4">
        <div className="card-body">
          <CompanyHeader
            companyInformation={postDetail}
            heightBg={"150px"}
            logoSize={"30px"}
            showFollowButton={false}
          />
          <h5>Thông tin công ty</h5>
          <ul className="list-unstyled">
            <li>
              <strong>Lĩnh vực:</strong> {postDetail?.industry_name}
            </li>
            <li>
              <strong>Ngành nghề:</strong> {postDetail?.job_function_name}
            </li>
            <li>
              <strong>Địa chỉ:</strong> {postDetail?.address}
            </li>
          </ul>
        </div>
      </div>

      {isLoadingRelatedJobs || relatedJobs?.length === 0 ? (
        <div>
          {" "}
          Rất tiếc, hiện chúng tôi không tìm thấy công việc tương tự.
        </div>
      ) : (
        <Card>
          <Card.Body>
            <Card.Title className="mb-3">
              CÁC CÔNG VIỆC TƯƠNG TỰ
            </Card.Title>
            <ListGroup variant="flush">
              {relatedJobs?.map((job, index) => (
                <ListGroup.Item
                  key={index}
                  className="d-flex align-items-start"
                >
                  <NavLink to={`/company-detail/${job?.company_id}`}>
                    <img
                      src={job.company_logo}
                      alt={job.company_name}
                      width="100"
                      height="100"
                      className="me-3"
                    />
                  </NavLink>
                  <div>
                    <h6 className="mb-1">
                      <NavLink to={`/post-detail/${job?.job_id}`} className="text-decoration-none">
                        {job.title}
                      </NavLink>
                    </h6>
                    <div>
                      <NavLink to={`/company-detail/${job?.company_id}`} className="text-decoration-none custom-hover-3">
                        {job.company_name}
                      </NavLink>
                    </div>
                    <div>
                      <strong>Lương:</strong>{" "}
                      {job.salary_max === 0 && job.salary_min === 0
                        ? "Thỏa thuận"
                        : `${formatNumberToTr(
                            job.salary_min
                          )} - ${formatNumberToTr(
                            job.salary_max
                          )} /tháng`}
                    </div>
                    <div>
                      <i className="bi bi-geo-alt"></i>{" "}
                      {job.work_location_name}
                    </div>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}
