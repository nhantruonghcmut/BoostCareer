import { useId } from "react";

const martialStatusOptions = ["Không yêu cầu", "Đã kết hôn", "Độc thân"];
const workingTypeOptions = ["full-time", "part-time", "flexible"];

export default function JobRequirementsFields({
  newPost,
  setNewPost,
}) {
  const id = useId();
  return (
    <>
      <div className="row">
        <div className="col-md-6 mb-3">
          <span className="form-label">Độ tuổi</span>
          <div className="d-flex">
            <input
              type="number"
              className="form-control me-2"
              placeholder="Từ"
              aria-label="Độ tuổi tối thiểu"
              min={18}
              value={newPost?.require_age_min}
              onChange={(e) =>
                setNewPost({
                  ...newPost,
                  require_age_min: e.target.value,
                })
              }
            />
            <input
              type="number"
              className="form-control"
              placeholder="Đến"
              aria-label="Độ tuổi tối đa"
              min={18}
              value={newPost?.require_age_max}
              onChange={(e) =>
                setNewPost({
                  ...newPost,
                  require_age_max: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <label htmlFor={`${id}-gender`} className="form-label">
            Giới tính
          </label>
          <select
            className="form-select"
            id={`${id}-gender`}
            value={newPost?.require_gender ?? "Không yêu cầu"}
            onChange={(e) =>
              setNewPost({
                ...newPost,
                require_gender: e.target.value,
              })
            }
          >
            <option value="Không yêu cầu">
              Không yêu cầu
            </option>
            <option value="nam">Nam</option>
            <option value="nữ">Nữ</option>
          </select>
        </div>
      </div>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor={`${id}-marital`} className="form-label">
            Tình trạng hôn nhân
          </label>
          <select
            className="form-select"
            id={`${id}-marital`}
            value={newPost?.require_marital_status ?? "Không yêu cầu"}
            onChange={(e) =>
              setNewPost({
                ...newPost,
                require_marital_status: e.target.value,
              })
            }
          >
            {martialStatusOptions.map((option) => (
              <option value={option} key={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6 mb-3">
          <label htmlFor={`${id}-work-type`} className="form-label">
            Loại hình làm việc
          </label>
          <select
            className="form-select"
            id={`${id}-work-type`}
            value={newPost?.working_type ?? "full-time"}
            onChange={(e) =>
              setNewPost({ ...newPost, working_type: e.target.value })
            }
          >
            {workingTypeOptions.map((option) => (
              <option value={option} key={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
