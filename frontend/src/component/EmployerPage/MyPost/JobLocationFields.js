export default function JobLocationFields({
  newPost,
  setNewPost,
  handleBlurPost,
  errorsPost,
  city,
}) {
  return (
    <>
      <div className="row mb-3">
        <div className="">
          <label htmlFor="working_time" className="form-label">
            Thời gian làm việc*
          </label>
          <input
            type="text"
            className="form-control"
            id="working_time"
            name="working_time"
            placeholder="Nhập thời gian làm việc"
            value={newPost?.working_time}
            onChange={(e) =>
              setNewPost({ ...newPost, working_time: e.target.value })
            }
            onBlur={handleBlurPost}
          />
          {errorsPost.working_time && (
            <div className="alert alert-danger mt-2">
              {errorsPost.working_time}
            </div>
          )}
        </div>
      </div>
      <div className="col-md-6 mb-3">
        <label htmlFor="work_location" className="form-label">
          Khu vực làm việc*
        </label>
        <select
          className="form-select"
          id="work_location"
          name="work_location"
          value={newPost.work_location || ""}
          selected={newPost?.work_location}
          onChange={(e) => {
            setNewPost({ ...newPost, work_location: e.target.value });
            handleBlurPost(e);
          }}
          required
        >
          <option value="" disabled>
            Chọn địa điểm
          </option>
          {city?.map((option) => (
            <option value={option.city_id} key={option.city_id}>
              {option.city_name}
            </option>
          ))}
        </select>
        {newPost.work_location === "" && (
          <div className="alert alert-danger mt-2">
            <p>Vui lòng chọn khu vực làm việc.</p>
          </div>
        )}
      </div>
      <div className="row mb-3">
        <div className="">
          <label htmlFor="address" className="form-label">
            Địa điểm làm việc
          </label>
          <input
            type="text"
            className="form-control"
            id="address"
            name="address"
            placeholder="Nhập Địa điểm làm việc"
            value={newPost.address}
            onChange={(e) =>
              setNewPost({ ...newPost, address: e.target.value })
            }
            onBlur={handleBlurPost}
          />
          {errorsPost.address && (
            <div className="alert alert-danger mt-2">
              {errorsPost.address}
            </div>
          )}
        </div>
      </div>
      <div className="row mb-3">
        <div className="">
          <label htmlFor="more_requirements" className="form-label">
            Yêu cầu khác
          </label>
          <textarea
            rows={3}
            type="text"
            className="form-control"
            id="more_requirements"
            name="more_requirements"
            placeholder="Nhập yêu cầu khác nếu có"
            value={newPost.more_requirements.replace(/%00endl/g, "\n")}
            onChange={(e) =>
              setNewPost({
                ...newPost,
                more_requirements: e.target.value.replace(
                  /\n/g,
                  "%00endl"
                ),
              })
            }
          />
        </div>
      </div>
    </>
  );
}
