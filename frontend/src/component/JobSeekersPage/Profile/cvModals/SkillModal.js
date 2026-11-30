import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function SkillModal({
  skillInput,
  setSkillInput,
  handleAddSkillOptions,
  tags,
  skillAdd,
  handleRemoveSkill,
  handleAddSkill,
}) {
  return (
    <BootstrapModal id="addSkill" title="Thêm kỹ năng">
      <div className="modal-body">
        <form>
          <div className="row mb-3">
            <div className="col">
              <label htmlFor="field" className="form-label">
                Kỹ năng
              </label>
              <input
                value={skillInput}
                type="text"
                className="form-control"
                placeholder="Nhập kỹ năng"
                onChange={(e) => {
                  setSkillInput(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && skillInput.trim() !== "") {
                    e.preventDefault();
                    handleAddSkillOptions(skillInput);
                  }
                }}
              />
              <ul className="list-group">
                {skillInput !== "" &&
                  tags
                    ?.filter((tag) =>
                      tag.tags_content
                        .toLowerCase()
                        .includes(skillInput.toLowerCase())
                    )
                    .map((skill, index) => (
                      <li
                        key={index}
                        className="list-group-item list-group-item-action ms-2 mr-2"
                        onClick={() => handleAddSkillOptions(skill)}
                      >
                        {skill.tags_content}
                      </li>
                    ))}
              </ul>
              <div className="mt-2">
                {skillAdd?.map((skill, index) => (
                  <span
                    key={index}
                    className="badge bg-primary me-2"
                    style={{ cursor: "pointer" }}
                    onClick={() => handleRemoveSkill(skill)}
                  >
                    {skill.tags_content}{" "}
                    <span className="ms-1">&times;</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-secondary"
          data-bs-dismiss="modal"
        >
          Hủy
        </button>
        <button
          type="button"
          className="btn btn-primary"
          data-bs-dismiss="modal"
          aria-label="Close"
          onClick={handleAddSkill}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
