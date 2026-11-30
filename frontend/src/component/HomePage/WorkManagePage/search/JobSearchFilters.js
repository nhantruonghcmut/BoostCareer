import { useState } from "react";
import { toast } from "react-toastify";

// Thêm các hàm tiện ích để chuyển đổi giữa giá trị thực và giá trị logarit
const minSalary = 5000000;
const maxSalary = 200000000;

// Hàm chuyển đổi từ giá trị thực sang giá trị logarit (0-100)
const salaryToSliderValue = (salary) => {
  if (salary <= minSalary) return 0;
  if (salary >= maxSalary) return 100;

  // Tính toán theo hàm logarit
  const minLog = Math.log(minSalary);
  const maxLog = Math.log(maxSalary);
  const scale = (maxLog - minLog) / 100;

  return Math.round((Math.log(salary) - minLog) / scale);
};

// Hàm chuyển đổi từ giá trị logarit (0-100) sang giá trị thực
const sliderValueToSalary = (value) => {
  if (value <= 0) return minSalary;
  if (value >= 100) return maxSalary;

  const minLog = Math.log(minSalary);
  const maxLog = Math.log(maxSalary);
  const scale = (maxLog - minLog) / 100;

  // Tính giá trị chính xác
  const exactSalary = Math.exp(minLog + scale * value);

  // Làm tròn theo bước 100.000 VNĐ (100000)
  return Math.round(exactSalary / 500000) * 500000;
};

const jobTypes = [
  { id: 1, name: "Toàn thời gian", value: "full-time" },
  { id: 2, name: "Bán thời gian", value: "part-time" },
];
const experienceOptions = [
  { id: 1, name: "Dưới 1 năm", value: 1 },
  { id: 2, name: "Từ 1 đến 3 năm", value: 2 },
  { id: 3, name: "Từ 3-5 năm", value: 3 },
  { id: 4, name: "Trên 5 năm", value: 4 },
  { id: 5, name: "Trên 10 năm", value: 5 },
];

export default function JobSearchFilters({
  tempFilter,
  setTempFilter,
  applyFilters,
  cities,
  industries,
  jobFunctions,
  levels,
  tags,
}) {
  const [skillInput, setSkillInput] = useState("");
  const [filteredSkills, setFilteredSkills] = useState([]);

  const displaySalary = tempFilter.salary_expect || minSalary;
  const [sliderValue, setSliderValue] = useState(() => salaryToSliderValue(displaySalary));
  const salaryLabel = `${(displaySalary / 1000000).toFixed(1)} triệu`;

  // Cập nhật hàm handleSkillToggle chỉ để thêm/xóa kỹ năng, không cần liên kết với URL
  const handleSkillToggle = (skillId) => {
    setTempFilter((prev) => {
      const skills = [...prev.skills];
      const index = skills.indexOf(skillId);

      // Nếu kỹ năng chưa được chọn và đã đạt giới hạn 3 kỹ năng
      if (index === -1 && skills.length >= 3) {
        toast.warning("Bạn chỉ có thể chọn tối đa 3 kỹ năng!");
        return prev; // Không thêm kỹ năng mới
      }

      // Thêm hoặc xóa kỹ năng như bình thường
      if (index === -1) {
        skills.push(skillId);
      } else {
        skills.splice(index, 1);
      }

      return { ...prev, skills };
    });
  };

  // Cập nhật hàm handleSkillInputChange để kiểm tra nếu đã đạt giới hạn
  const handleSkillInputChange = (e) => {
    const value = e.target.value;
    setSkillInput(value);

    // Nếu đã đạt giới hạn kỹ năng, hiển thị thông báo và không tiếp tục tìm kiếm
    if (tempFilter.skills.length >= 3 && value.trim() !== "") {
      toast.info(
        "Bạn đã chọn tối đa 3 kỹ năng. Vui lòng xóa bớt để thêm kỹ năng mới."
      );
      setFilteredSkills([]);
      return;
    }

    if (value.trim() === "") {
      setFilteredSkills([]);
    } else {
      const filtered =
        tags?.filter((skill) =>
          skill.tags_content.toLowerCase().includes(value.toLowerCase())
        ) || [];
      setFilteredSkills(filtered.slice(0, 5));
    }
  };

  const handleSalaryChange = (e) => {
    const value = parseInt(e.target.value);
    const salary = sliderValueToSalary(value);

    setSliderValue(value);
    setTempFilter((previous) => ({ ...previous, salary_expect: salary }));
  };

  return (
    <div className="col-lg-3 mb-4 ">
      <form
        className="p-3 border rounded shadow-sm bg-light"
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters();
        }}
      >
        <label htmlFor="job-search-title" className="d-block fw-bold mb-3">Tìm kiếm theo chức danh</label>
        <div className="input-group mb-3">
          <input
            id="job-search-title"
            className="form-control"
            placeholder="Tên công việc bạn muốn tìm kiếm"
            value={tempFilter.title}
            onChange={(e) =>
              setTempFilter({
                ...tempFilter,
                title: e.target.value,
              })
            }
          />
          <button
            className="btn btn-outline-success"
            type="submit"
            aria-label="Tìm kiếm việc làm"
          >
            <i className="bi bi-search" aria-hidden="true"></i>
          </button>
        </div>
        <label htmlFor="job-search-location" className="d-block fw-bold mb-2">Tìm kiếm theo địa điểm làm việc</label>
        <select
          id="job-search-location"
          className="form-select mb-3"
          onChange={(e) =>
            setTempFilter({
              ...tempFilter,
              work_location: e.target.value,
            })
          }
          value={tempFilter.work_location}
        >
          <option value="">Chọn tỉnh thành</option>
          {cities?.map((c) => (
            <option key={c.city_id} value={c.city_id}>
              {c.city_name}
            </option>
          ))}
        </select>
        <label htmlFor="job-search-industry" className="d-block fw-bold mb-2">Tìm kiếm theo lĩnh vực</label>
        <select
          id="job-search-industry"
          className="form-select mb-3"
          onChange={(e) =>
            setTempFilter({
              ...tempFilter,
              industry_id: e.target.value,
            })
          }
          value={tempFilter.industry_id}
        >
          <option value="">Chọn lĩnh vực bạn quan tâm</option>
          {industries?.map((c) => (
            <option key={c.industry_id} value={c.industry_id}>
              {c.industry_name}
            </option>
          ))}
        </select>
        <label htmlFor="job-search-function" className="d-block fw-bold mb-2">Tìm kiếm theo ngành nghề</label>
        <select
          id="job-search-function"
          className="form-select mb-3"
          onChange={(e) =>
            setTempFilter({
              ...tempFilter,
              job_function_id: e.target.value,
            })
          }
          value={tempFilter.job_function_id}
        >
          <option value="">Chọn ngành nghề bạn quan tâm</option>
          {jobFunctions?.map((c) => (
            <option key={c.job_function_id} value={c.job_function_id}>
              {c.job_function_name}
            </option>
          ))}
        </select>
        <label htmlFor="job-search-experience" className="d-block fw-bold mb-2">Tìm kiếm mức độ yêu cầu kinh nghiệm</label>
        <select
          id="job-search-experience"
          className="form-select mb-3"
          onChange={(e) =>
            setTempFilter({
              ...tempFilter,
              require_experience: e.target.value,
            })
          }
          value={tempFilter.require_experience}
        >
          <option value="">Chọn mức kinh nghiệm phù hợp với bạn</option>
          {experienceOptions?.map((c) => (
            <option key={c.id} value={c.value}>
              {c.name}
            </option>
          ))}
        </select>

        <fieldset>
          <legend className="h6 fw-bold mt-3">Hình thức công việc</legend>
          {jobTypes.map((type) => (
            <div className="form-check mb-2" key={type.id}>
              <input
                className="form-check-input"
                type="checkbox"
                id={`jobtype-${type.id}`}
                checked={tempFilter.working_type === type.value}
                onChange={(e) => {
                  setTempFilter({
                    ...tempFilter,
                    working_type: e.target.checked ? type.value : "",
                  });
                }}
              />
              <label
                className="form-check-label"
                htmlFor={`jobtype-${type.id}`}
              >
                {type.name}
              </label>
            </div>
          ))}
        </fieldset>

        <label htmlFor="job-search-level" className="d-block fw-bold mt-3 mb-2">Cấp bậc công việc</label>
        <select
          id="job-search-level"
          className="form-select mb-3"
          onChange={(e) =>
            setTempFilter({
              ...tempFilter,
              level_id: e.target.value ? parseInt(e.target.value) : "",
            })
          }
          value={tempFilter.level_id}
        >
          <option value="">Chọn cấp bậc công việc</option>
          {levels?.map((level) => (
            <option key={level.level_id} value={level.level_id}>
              {level.level_name}
            </option>
          ))}
        </select>

        <label htmlFor="job-search-skills" className="d-block fw-bold mt-3 mb-2">
          Kỹ năng công việc
          <span className="text-muted fs-6 ms-2" aria-hidden="true">
            ({tempFilter.skills.length}/3)
          </span>
        </label>
        <div className="mb-3">
          <div className="input-group mb-2">
            <input
              id="job-search-skills"
              type="text"
              className="form-control form-control-sm"
              placeholder="Tìm kỹ năng..."
              value={skillInput}
              onChange={handleSkillInputChange}
              disabled={tempFilter.skills.length >= 3} // Disable input khi đạt giới hạn
            />
          </div>

          {filteredSkills.length > 0 && tempFilter.skills.length < 3 && (
            <div
              className="border rounded p-2 mb-3"
              style={{ maxHeight: "150px", overflowY: "auto" }}
            >
              {filteredSkills.map((skill) => (
                <button
                  type="button"
                  key={skill.tag_id}
                  className="btn btn-sm btn-outline-secondary d-block w-100 text-start text-break mb-1"
                  onClick={() => {
                    handleSkillToggle(skill.tag_id);
                    setSkillInput("");
                    setFilteredSkills([]);
                  }}
                >
                  {skill.tags_content}
                </button>
              ))}
            </div>
          )}

          {tempFilter.skills.length === 3 && skillInput === "" && (
            <div className="alert alert-info py-1 small">
              Bạn đã chọn tối đa 3 kỹ năng. Xóa bớt để thêm kỹ năng mới.
            </div>
          )}
          {tempFilter.skills.length > 0 && (
            <div className="d-flex flex-wrap gap-1 mt-2">
              {tempFilter.skills.map((skillId) => {
                const skill = tags?.find((s) => s.tag_id === skillId);
                const name = skill?.tags_content || `Kỹ năng ID: ${skillId}`;
                return (
                  <span
                    key={skillId}
                    className="badge bg-success d-flex align-items-center text-wrap text-break mw-100"
                  >
                    {name}
                    <button
                      type="button"
                      className="btn btn-sm btn-success p-0 ms-1"
                      aria-label={`Xóa kỹ năng ${name}`}
                      onClick={() => handleSkillToggle(skillId)}
                    >
                      <i className="bi bi-x-circle" aria-hidden="true"></i>
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3 mb-2">
          <label htmlFor="job-search-salary" className="fw-bold">Mức lương mong muốn</label>
          <span className="badge bg-primary text-nowrap" aria-hidden="true">{salaryLabel}</span>
        </div>
        <div className="mb-2">
          <input
            id="job-search-salary"
            type="range"
            className="form-range mb-2"
            aria-valuetext={`${salaryLabel} VNĐ`}
            min="0"
            max="100"
            step="1"
            value={sliderValue}
            onChange={handleSalaryChange}
          />
          <div className="d-flex justify-content-between small text-muted">
            <span>{(minSalary / 1000000).toFixed(1)} triệu</span>
            <span>{(maxSalary / 1000000).toFixed(1)} triệu</span>
          </div>


        </div>

        <button
          className="btn btn-outline-success btn-sm mt-2 w-100"
          type="submit"
        >
          Áp dụng bộ lọc
        </button>
      </form>
    </div>
  );
}
