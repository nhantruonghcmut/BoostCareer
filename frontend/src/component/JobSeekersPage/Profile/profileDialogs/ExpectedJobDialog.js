import ProfileDialog from "./ProfileDialog";

export default function ExpectedJobDialog({
  expectedJob,
  setExpectedJob,
  city,
  handleBlurExpectedJob,
  errorsExpectedJob,
  handleUpdateExpectedJob,
  isUpdatingJob,
  validExpectedJob,
}) {
  return (
    <ProfileDialog
      id="expectedJob"
      title="Công việc mong muốn"
      onUpdate={handleUpdateExpectedJob}
      updating={isUpdatingJob}
      disabled={isUpdatingJob || !validExpectedJob}
    >
      <form>
        <div className="row mb-3">
          <div className="col-md-6">
            <label htmlFor="profile-expected-city" className="form-label">
              Nơi làm việc
            </label>
            <select
              className="form-select"
              id="profile-expected-city"
              value={expectedJob.city_id}
              onChange={(e) =>
                setExpectedJob({
                  ...expectedJob,
                  city_id: e.target.value,
                })
              }
            >
              {city?.map((option) => (
                <option value={option.city_id} key={option.city_id}>
                  {option.city_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="profile-expected-salary" className="form-label">
            Mức lương mong muốn (VNĐ)
          </label>
          <input
            type="number"
            step="1000000"
            min="1000000"
            className="form-control"
            id="profile-expected-salary"
            name="expectedSalary"
            placeholder="Nhập mức lương mong muốn"
            value={
              expectedJob.salary_expect < 0
                ? 0
                : expectedJob.salary_expect
            }
            onChange={(e) =>
              setExpectedJob({
                ...expectedJob,
                salary_expect: e.target.value,
              })
            }
            onBlur={handleBlurExpectedJob}
          />
          {errorsExpectedJob.expectedSalary && (
            <div className="alert alert-danger mt-2">
              {errorsExpectedJob.expectedSalary}
            </div>
          )}
        </div>
      </form>
    </ProfileDialog>
  );
}
