export default function JobDetailsFields({
  newPost,
  setNewPost,
  handleBlurPost,
  errorsPost,
  industry,
  jobFunction,
  edu,
}) {
  return (
    <>
      <div className="row mb-3">
        <div className="">
          <label htmlFor="title" className="form-label">
            Tiêu đề bài đăng*
          </label>
          <input
            type="text"
            className="form-control"
            id="title"
            name="title"
            placeholder="Nhập tiêu đề bài đăng"
            value={newPost.title}
            onChange={(e) =>
              setNewPost({ ...newPost, title: e.target.value })
            }
            onBlur={handleBlurPost}
          />
          {errorsPost.title && (
            <div className="alert alert-danger mt-2">
              {errorsPost.title}
            </div>
          )}
        </div>
      </div>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="startYear" className="form-label">
            Lĩnh vực*
          </label>
          <select
            className="form-select"
            id="field"
            value={newPost.industry_id}
            onChange={(e) =>
              setNewPost({ ...newPost, industry_id: e.target.value })
            }
          >
            {industry?.map((option) => (
              <option
                value={option.industry_id}
                key={option.industry_id}
              >
                {option.industry_name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6 mb-3">
          <label htmlFor="endYear" className="form-label">
            Ngành nghề*
          </label>
          <select
            className="form-select"
            id="field"
            value={newPost.job_function_id}
            onChange={(e) =>
              setNewPost({
                ...newPost,
                job_function_id: e.target.value,
              })
            }
          >
            {jobFunction?.map((option) => (
              <option
                value={option.job_function_id}
                key={option.job_function_id}
              >
                {option.job_function_name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="row mb-3">
        <div className="col-md-3">
          <label htmlFor="endYear" className="form-label">
            Số lượng*
          </label>
          <input
            type="number"
            className="form-control me-2"
            placeholder="1"
            min={1}
            value={newPost.quantity}
            onChange={(e) =>
              setNewPost({ ...newPost, quantity: e.target.value })
            }
          />
        </div>
        <div className="col-md-9 row">
          <label className="form-label">Mức lương</label>
          <div className="d-flex">
            <input
              type="number"
              className="form-control me-2"
              placeholder="Từ"
              step={1000000}
              min={1000000}
              value={newPost.salary_min}
              onChange={(e) =>
                setNewPost({ ...newPost, salary_min: e.target.value })
              }
            />
            <input
              type="number"
              className="form-control"
              placeholder="Đến"
              step={1000000}
              min={1000000}
              value={newPost.salary_max}
              onChange={(e) =>
                setNewPost({ ...newPost, salary_max: e.target.value })
              }
            />
          </div>
        </div>
      </div>
      <div className="mb-3">
        <label htmlFor="describle" className="form-label">
          Mô tả công việc
        </label>
        <textarea
          className="form-control"
          id="describle"
          name="describle"
          rows={3}
          placeholder="Nhập mô tả công việc"
          value={(newPost.describle ?? "").replace(/%00endl/g, "\n")}
          onChange={(e) =>
            setNewPost({
              ...newPost,
              describle: e.target.value.replace(/\n/g, "%00endl"),
            })
          }
          onBlur={handleBlurPost}

        />
        {errorsPost.describle && (
          <div className="alert alert-danger mt-2">
            {errorsPost.describle}
          </div>
        )}
      </div>
      <div className="row">
        <label htmlFor="benefits" className="form-label">
          Yêu cầu công việc
        </label>
        <div className="col-md-6 mb-3">
          <label htmlFor="startYear" className="form-label">
            Kinh nghiệm*
          </label>
          <input
            type="number"
            className="form-control me-2"
            placeholder="Năm kinh nghiệm"
            step={1}
            min={0}
            value={newPost.require_experience}
            onChange={(e) =>
              setNewPost({
                ...newPost,
                require_experience: e.target.value,
              })
            }
          />
        </div>
        <div className="col-md-6 mb-3">
          <label htmlFor="endYear" className="form-label">
            Trình độ học vấn*
          </label>
          <select
            className="form-select"
            id="field"
            value={newPost.require_education}
            onChange={(e) =>
              setNewPost({
                ...newPost,
                require_education: e.target.value,
              })
            }
          >
            {edu?.map((option) => (
              <option
                value={option.education_id}
                key={option.education_id}
              >
                {option.education_title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
