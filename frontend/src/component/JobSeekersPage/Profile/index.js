import React, { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import {
  useGetCitiesQuery,
  useGetLevelsQuery,
  useGetJobFunctionQuery,
  useGetNationsQuery,
} from "../../../redux_toolkit/CategoryApi.js";
import formatDate from "../../../utils/formatDate.js";
import {
  useGetItemProfileQuery,
  // useUpdateProfileMutation,
  useUpdateProfileImageMutation,
  // useUpdateExpectedJobMutation,
  useUpdateItemProfileMutation,
} from "../../../redux_toolkit/jobseekerApi.js";
import { toast } from "react-toastify";
import { validateField } from "../../../utils/validateField";
import AvatarDialog from "./profileDialogs/AvatarDialog";
import BasicProfileDialog from "./profileDialogs/BasicProfileDialog";
import ExpectedJobDialog from "./profileDialogs/ExpectedJobDialog";

// Hàm chuyển đổi định dạng ngày tháng cho input date
const formatDateForInput = (dateString) => {
  if (!dateString) return "";

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return ""; // Invalid date

    // Format as YYYY-MM-DD
    return date.toISOString().split("T")[0];
  } catch (error) {
    console.error("Error formatting date:", error);
    return "";
  }
};

export default function JobSeekerProfile() {
  const { user } = useSelector((state) => state.auth);
  const { data: edu } = useGetItemProfileQuery({
    type: "education"
  });
  const highestEducation = edu?.reduce((highest, current) => {
    return current.education_id > highest.education_id ? current : highest;
  }, edu[0]);

  const { data: level } = useGetLevelsQuery();
  const { data: city } = useGetCitiesQuery(84);

  const { data: job_function } = useGetJobFunctionQuery();
  const { data: nation } = useGetNationsQuery();
  console.log("job_function:", job_function);
  // Sử dụng refetchOnMountOrArgChange để đảm bảo dữ liệu luôn được refresh
  const {
    data: userInformation,
    isLoading,
    error,
    refetch,
  } = useGetItemProfileQuery(
    { type: "Basic"},
    {
      skip: !user?.id,
      refetchOnMountOrArgChange: true,
    }
  );

  // Debug API response
  console.log("UserInformation response:", userInformation);

  // const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [updateProfileImage, { isLoading: isUpdatingImage }] =
    useUpdateProfileImageMutation();
  // const [updateExpectedJobData, { isLoading: isUpdatingJob }] = useUpdateExpectedJobMutation();
  const [updateItemProfile, { isLoading: isUpdatingJob }] =
    useUpdateItemProfileMutation();

  // const [hideStatus, setHideStatus] = useState(false);

  const [expectedJob, setExpectedJob] = useState({
    city_id: "",
    salary_expect: "",
  });

  const [updateProfileData, setUpdateProfileData] = useState({
    full_name: "",
    title: "",
    year_exp: "",
    level_id: "1",
    phone_number: "",
    address: "",
    birthday: "",
    marital_status: "",
    nationality_id: "",
    job_function_id: "",
    gender: "",
  });

  const [image, setImage] = useState(null);

  //Validate form data
  const [validProfile, setValidProfile] = useState(false);
  const [errorsProfile, setErrorsProfile] = useState({
    name: "",
    title: "",
    address: "",
    expr: "",
  });
  const handleBlurProfile = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value); // Validate each field
    setErrorsProfile((prev) => ({ ...prev, [name]: error })); // Update error state
  };

  const [validExpectedJob, setValidExpectedJob] = useState(false);
  const [errorsExpectedJob, setErrorsExpectedJob] = useState({
    // city_id: "",
    expectedSalary: "",
  });
  const handleBlurExpectedJob = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value); // Validate each field
    setErrorsExpectedJob((prev) => ({ ...prev, [name]: error })); // Update error state
  };

  useEffect(() => {
    const noErrors = Object.values(errorsProfile).every((err) => err === "");
    setValidProfile(noErrors);
  }, [errorsProfile]);

  useEffect(() => {
    const noErrors = Object.values(errorsExpectedJob).every(
      (err) => err === ""
    );
    setValidExpectedJob(noErrors);
  }, [errorsExpectedJob]);

  // Cập nhật form data khi có thông tin user - đảm bảo đưa cả birthday vào
  useEffect(() => {
    if (userInformation) {
      console.log("Setting form data from user information:", userInformation);

      setUpdateProfileData({
        full_name: userInformation.full_name || "",
        title: userInformation.title || "",
        year_exp: userInformation.year_exp || "",
        level_id: userInformation.level_id || "1",
        // phone_number: userInformation.phone_number || "",
        address: userInformation.address || "",
        birthday: formatDateForInput(userInformation.birthday) || "",
        gender: userInformation.gender || "",
        marital_status: userInformation.marital_status || "",
        nationality_id: userInformation.nationality_id || "",
        job_function_id: userInformation.job_function_id || "",
      });

      setExpectedJob({
        city_id: userInformation.city_id || "",
        salary_expect: userInformation.salary_expect || "",
      });
    }
  }, [userInformation]);

  // Khi cập nhật thành công, refetch data để hiển thị dữ liệu mới nhất
  const handleUpdateProfileSuccess = () => {
    refetch();
  };

  const handleUpdateExpectedJob = async () => {
    try {
      await updateItemProfile({
        type: "Basic",
        data: {
          ...expectedJob,
        },
      }).unwrap();
      toast.success("Cập nhật công việc mong muốn thành công!");
      handleUpdateProfileSuccess();
    } catch (error) {
      console.error("Update expected job error:", error);
      toast.error("Cập nhật công việc mong muốn thất bại!");
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await updateItemProfile({
        type: "Basic",
        data: {
          ...updateProfileData,
        },
      }).unwrap();
      toast.success("Cập nhật thông tin thành công!");
      handleUpdateProfileSuccess();
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error("Cập nhật thông tin thất bại!");
    }
  };

  const handleUpdateImage = async () => {
    if (!image) {
      toast.error("Vui lòng chọn ảnh!");
      return;
    }

    try {
      await updateProfileImage({
        image: image,
      }).unwrap();
      toast.success("Cập nhật ảnh đại diện thành công!");
      handleUpdateProfileSuccess();
    } catch (error) {
      console.error("Update image error:", error);
      toast.error("Cập nhật ảnh đại diện thất bại!");
    }
  };

  // Hiển thị loading state
  if (isLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "300px" }}
      >
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="alert alert-danger">
        Lỗi khi tải dữ liệu: {error.status}{" "}
        {error.data?.message || "Unknown error"}
        <button
          className="btn btn-sm btn-outline-danger ms-2"
          onClick={refetch}
        >
          Thử lại
        </button>
      </div>
    );
  }

  // Hiển thị khi không có dữ liệu
  if (!userInformation) {
    return (
      <div className="alert alert-warning">
        Không tìm thấy thông tin người dùng!
        <button
          className="btn btn-sm btn-outline-warning ms-2"
          onClick={refetch}
        >
          Tải lại
        </button>
      </div>
    );
  }

  // Main render với dữ liệu đã có
  return (
    <div>
      <AvatarDialog
        setImage={setImage}
        handleUpdateImage={handleUpdateImage}
        isUpdatingImage={isUpdatingImage}
      />
      <BasicProfileDialog
        userInformation={userInformation}
        updateProfileData={updateProfileData}
        setUpdateProfileData={setUpdateProfileData}
        handleBlurProfile={handleBlurProfile}
        errorsProfile={errorsProfile}
        level={level}
        job_function={job_function}
        nation={nation}
        handleUpdateProfile={handleUpdateProfile}
        isUpdatingJob={isUpdatingJob}
        validProfile={validProfile}
      />
      <ExpectedJobDialog
        expectedJob={expectedJob}
        setExpectedJob={setExpectedJob}
        city={city}
        handleBlurExpectedJob={handleBlurExpectedJob}
        errorsExpectedJob={errorsExpectedJob}
        handleUpdateExpectedJob={handleUpdateExpectedJob}
        isUpdatingJob={isUpdatingJob}
        validExpectedJob={validExpectedJob}
      />

      <div className="bg-light rounded-2 me-2 my-2 p-2">
        <div className="d-flex justify-content-start align-items-center mb-2">
          <h3 className="me-2">Hồ sơ của bạn</h3>
          {userInformation?.status_ === 1 ? (
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip>Tài khoản bạn đang hoạt động bình thường</Tooltip>
              }
            >
              <span className="text-success">
                <span
                  className="bg-success d-inline-block rounded-circle me-2"
                  style={{ width: "10px", height: "10px" }}
                ></span>
                Active
              </span>
            </OverlayTrigger>
          ) : (
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip>
                  Tài khoản bạn đang bị khóa, vui lòng liên hệ admin để được hỗ
                  trợ
                </Tooltip>
              }
            >
              <span className="text-danger">
                <span
                  className="bg-danger d-inline-block rounded-circle me-2"
                  style={{ width: "10px", height: "10px" }}
                ></span>
                Blocked
              </span>
            </OverlayTrigger>
          )}
        </div>
      </div>

      <div className="container">
        <div
          className="card shadow-sm"
          style={{ maxWidth: "90vw", margin: "0 auto" }}
        >
          <div className="row g-0">
            <div className="col-md-2 p-3 text-center">
              <img
                src={
                  userInformation?.avatar || "/img/default-user/user-avatar.png"
                }
                style={{ height: 120, width: 120 }}
                className="rounded-circle img-thumbnail"
                alt="ProfilePicture"
              />
              <div className="mt-2">
                <span
                  className="badge bg-success"
                  data-bs-toggle="modal"
                  data-bs-target="#updateImage"
                >
                  <i className="bi bi-camera"></i>
                </span>
              </div>
            </div>
            <div className="col-md-10">
              <div className="card-body">
                <h5 className="card-title d-flex justify-content-between align-items-center">
                  {userInformation?.full_name}
                  <button
                    className="btn btn-sm btn-outline-primary"
                    data-bs-toggle="modal"
                    data-bs-target="#updateProfile"
                  >
                    <i className="bi bi-pencil-square" /> Edit
                  </button>
                </h5>
                <p className="card-text text-muted">
                  {/* <i className="fa fa-briefcase" /> */}
                  {userInformation?.title}
                </p>
                <div className="row">
                  <span className="col-md-6 col-sm-0">
                    <p className="lh-1 d-inline me-5">
                      {" "}
                      <strong>Lĩnh vực: </strong>
                      {userInformation?.job_function_name}
                    </p>
                  </span>

                  <span className="col-md-5 col-sm-0">
                    <p className="lh-1 d-inline">
                      {" "}
                      <strong>Cấp bậc hiện tại: </strong>
                      {userInformation?.level_name}
                    </p>
                  </span>
                </div>

                <div className="row">
                  <span className="col-md-6 col-sm-0">
                    <i className="bi bi-briefcase-fill me-2"></i>
                    {userInformation?.year_exp
                      ? `${userInformation.year_exp} năm kinh nghiệm`
                      : "Chưa có kinh nghiệm"}
                  </span>

                  <span className="col-md-5 col-sm-0">
                    <i className="bi bi-mortarboard-fill me-2"></i>
                    {highestEducation?.education_title
                      ? highestEducation.education_title
                      : "Chưa"}
                  </span>
                </div>
                <div className="row">
                  <span className="col-md-6 col-sm-0">
                    <i className="bi bi-envelope-fill me-2"></i>
                    {userInformation?.email || "Chưa cập nhật"}
                  </span>
                  <span className="col-md-5 col-sm-0">
                    <i className="bi bi-telephone-fill me-2"></i>
                    {userInformation?.phone_number
                      ? userInformation.phone_number
                      : "Chưa có số điện thoại liên lạc"}
                  </span>
                </div>
                <div className="row">
                  <span className="col-md-6 col-sm-0">
                    <i className="bi bi-house-door-fill me-2"></i>
                    {userInformation?.address
                      ? userInformation.address
                      : "Chưa có thông tin địa chỉ"}
                  </span>
                  <span className="col-md-5 col-sm-0">
                    <i className="bi bi-heart-fill me-2"></i>
                    {userInformation?.marital_status
                      ? userInformation?.marital_status
                      : "Chưa cập nhật"}
                  </span>
                </div>
                <div className="row">
                  <span className="col-md-6 col-sm-0">
                    <i className="bi bi-calendar2-date me-2"></i>
                    {userInformation?.birthday
                      ? formatDate(userInformation.birthday)
                      : "Chưa cập nhật"}
                  </span>
                  <span className="col-md-5 col-sm-0">
                    <i className="bi bi-globe me-2"></i>
                    {userInformation?.nation_name
                      ? userInformation?.nation_name
                      : "Chưa cập nhật"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-2">
        <div
          className="card shadow-sm"
          style={{ maxWidth: "90vw", margin: "0 auto" }}
        >
          <div className="card-body d-flex justify-content-between ">
            <h5 className="card-title d-flex justify-content-between align-items-center">
              Công việc mong muốn
            </h5>
            <button
              className="btn btn-sm btn-outline-primary"
              data-bs-toggle="modal"
              data-bs-target="#expectedJob"
            >
              <i className="bi bi-pencil-square " /> Edit
            </button>
          </div>

          <div className="row p-3">
            <span className="col-md-3  col-sm-0">Nơi làm việc</span>
            <span className="col-md-5 col-sm-0 fw-bold">
              {userInformation?.city_name || "Chưa xác định"}
            </span>
          </div>
          <div className="row p-3 pt-0">
            <span className="col-md-3 col-sm-0 ">
              Mức lương mong muốn (VNĐ/tháng)
            </span>
            <span className="col-md-5 col-sm-0 fw-bold">
              {userInformation.salary_expect || 0} (VNĐ/tháng)
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2 me-2 my-2 p-2">
        <div className="container my-3">
          <ul className="nav nav-tabs">
            <li className="nav-item">
              <NavLink
                to="/jobseeker/profile"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                end
              >
                <span className="me-3">Hồ sơ với Boost Career</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/jobseeker/profile/upload"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <span>Hồ sơ đính kèm</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
      <div className="container" style={{ minHeight: 'auto', overflow: 'visible' }}>
        <Outlet />
      </div>
    </div>
  );
}
