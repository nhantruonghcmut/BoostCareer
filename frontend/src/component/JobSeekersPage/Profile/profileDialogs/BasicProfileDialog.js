import ProfileDialog from "./ProfileDialog";

const maritalStatuses = ["Độc thân", "Đã kết hôn"];
const genders = ["male", "female"];

export default function BasicProfileDialog({
  userInformation,
  updateProfileData,
  setUpdateProfileData,
  handleBlurProfile,
  errorsProfile,
  level,
  job_function,
  nation,
  handleUpdateProfile,
  isUpdatingJob,
  validProfile,
}) {
  return (
    <ProfileDialog
      id="updateProfile"
      title="Cập nhật thông tin"
      onUpdate={handleUpdateProfile}
      updating={isUpdatingJob}
      disabled={isUpdatingJob || !validProfile}
    >
      <form>
        <div className="row mb-3">
          <div className="col-md-6">
            <label htmlFor="profile-full-name" className="form-label">
              Họ và tên
            </label>
            <input
              type="text"
              id="profile-full-name"
              name="name"
              placeholder="Họ và tên"
              className="form-control"
              required
              value={updateProfileData.full_name}
              onChange={(e) => {
                setUpdateProfileData({
                  ...updateProfileData,
                  full_name: e.target.value,
                });
              }}
              onBlur={handleBlurProfile}
            />
            {errorsProfile.name && (
              <div className="alert alert-danger mt-2">
                {errorsProfile.name}
              </div>
            )}
          </div>

          <div className="col-md-6">
            <label htmlFor="profile-job-title" className="form-label">
              Chức danh hiện tại
            </label>
            <input
              type="text"
              id="profile-job-title"
              name="title"
              placeholder="Chức vụ"
              className="form-control"
              value={updateProfileData.title}
              onChange={(e) => {
                setUpdateProfileData({
                  ...updateProfileData,
                  title: e.target.value,
                });
              }}
              onBlur={handleBlurProfile}
            />
            {errorsProfile.title && (
              <div className="alert alert-danger mt-2">
                {errorsProfile.title}
              </div>
            )}
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-6">
            <label htmlFor="profile-experience" className="form-label">
              Số năm kinh nghiệm
            </label>
            <input
              type="number"
              min="0"
              step="1"
              className="form-control"
              id="profile-experience"
              name="expr"
              placeholder="Nhập năm kinh nghiệm"
              value={
                updateProfileData.year_exp < 0
                  ? 0
                  : updateProfileData.year_exp
              }
              onChange={(e) =>
                setUpdateProfileData({
                  ...updateProfileData,
                  year_exp: e.target.value,
                })
              }
              onBlur={handleBlurProfile}
            />
            {errorsProfile.expr && (
              <div className="alert alert-danger mt-2">
                {errorsProfile.expr}
              </div>
            )}
          </div>

          <div className="col-md-6">
            <label htmlFor="profile-level" className="form-label">
              Cấp bậc hiện tại
            </label>
            <select
              className="form-select"
              id="profile-level"
              value={
                updateProfileData.level_id
                  ? updateProfileData.level_id
                  : userInformation?.level_id
              }
              onChange={(e) =>
                setUpdateProfileData({
                  ...updateProfileData,
                  level_id: e.target.value,
                })
              }
            >
              {level?.map((option) => (
                <option value={option.level_id} key={option.level_id}>
                  {option.level_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-md-6">
            <label htmlFor="profile-email" className="form-label">
              Email
            </label>
            <input
              type="text"
              id="profile-email"
              placeholder="Email"
              className="form-control"
              value={userInformation.email}
              disabled
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="profile-phone-number" className="form-label">
              Số điện thoại
            </label>
            <input
              type="text"
              id="profile-phone-number"
              placeholder="Số điện thoại"
              className="form-control"
              value={
                updateProfileData.phone_number
                  ? updateProfileData.phone_number
                  : userInformation?.phone_number
              }
              disabled
            />
          </div>
        </div>
        {/* bo sung them */}
        <div className="row mb-3">
          <div className="col-md-6">
            <label htmlFor="profile-birthday" className="form-label">
              Ngày sinh
            </label>
            <input
              value={updateProfileData.birthday || ""}
              type="date"
              className="form-control"
              id="profile-birthday"
              placeholder="Nhập ngày tháng năm sinh"
              min="1960-01-01"
              onChange={(e) => {
                setUpdateProfileData({
                  ...updateProfileData,
                  birthday: e.target.value,
                });
              }}
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="profile-gender" className="form-label">
              Giới tính
            </label>
            <select
              className="form-select"
              id="profile-gender"
              value={
                updateProfileData.gender
                  ? updateProfileData.gender
                  : userInformation?.gender
              }
              onChange={(e) =>
                setUpdateProfileData({
                  ...updateProfileData,
                  gender: e.target.value,
                })
              }
            >
              {genders?.map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-6">
            <label htmlFor="profile-job-function" className="form-label">
              Ngành nghề hiện tại
            </label>
            <select
              className="form-select"
              id="profile-job-function"
              value={
                updateProfileData.job_function_id
                  ? updateProfileData.job_function_id
                  : userInformation?.job_function_id
              }
              onChange={(e) =>
                setUpdateProfileData({
                  ...updateProfileData,
                  job_function_id: e.target.value,
                })
              }
            >
              {job_function?.map((option) => (
                <option
                  value={option.job_function_id}
                  key={option.job_function_id}
                >
                  {option.job_function_name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label htmlFor="profile-nationality" className="form-label">
              Quốc tịch
            </label>
            <select
              className="form-select"
              id="profile-nationality"
              value={
                updateProfileData.nationality_id
                  ? updateProfileData.nationality_id
                  : userInformation?.nationality_id
              }
              onChange={(e) =>
                setUpdateProfileData({
                  ...updateProfileData,
                  nationality_id: e.target.value,
                })
              }
            >
              {nation?.map((option) => (
                <option value={option.nation_id} key={option.nation_id}>
                  {option.nation_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* ket thuc bo sung */}
        <div className="row mb-3">
          <div className="col-md-8">
            <label htmlFor="profile-address" className="form-label">
              Địa chỉ liên lạc
            </label>
            <input
              type="text"
              id="profile-address"
              name="address"
              placeholder="Địa chỉ liên lạc"
              className="form-control"
              value={updateProfileData.address}
              onChange={(e) => {
                setUpdateProfileData({
                  ...updateProfileData,
                  address: e.target.value,
                });
              }}
              onBlur={handleBlurProfile}
            />
          </div>
          <div className="col-md-4">
            <label htmlFor="profile-marital-status" className="form-label">
              Tình trạng hôn nhân
            </label>
            <select
              className="form-select"
              id="profile-marital-status"
              value={
                updateProfileData?.marital_status
                  ? updateProfileData?.marital_status
                  : userInformation?.marital_status
              }
              onChange={(e) =>
                setUpdateProfileData({
                  ...updateProfileData,
                  marital_status: e.target.value,
                })
              }
            >
              {maritalStatuses?.map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </ProfileDialog>
  );
}
