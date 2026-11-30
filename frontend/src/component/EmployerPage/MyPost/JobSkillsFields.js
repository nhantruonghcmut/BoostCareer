const skillOptions = ["React", "React Native", "NodeJS", "Java", "Python"];
const languageOptions = [
  "Tiếng Anh",
  "Tiếng Nhật",
  "Tiếng Hàn",
  "Tiếng Trung",
];

export default function JobSkillsFields({
  skillInput,
  handleSkillInputChange,
  handleAddSkill,
  tags,
  newPost,
  handleRemoveSkill,
  languageInput,
  handleLanguageInputChange,
  handleAddLanguage,
  lang,
  handleRemoveLanguage,
}) {
  return (
    <>
      <div className="row mb-3">
        <div className="">
          <label htmlFor="postTitle" className="form-label">
            Kỹ năng
          </label>
          <input
            type="text"
            className="form-control"
            id="postTitle"
            placeholder="Nhập kỹ năng"
            value={skillInput}
            onChange={handleSkillInputChange}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                skillOptions.includes(skillInput)
              ) {
                e.preventDefault();
                handleAddSkill(skillInput);
              }
            }}
          />
        </div>
        <ul className="list-group">
          {tags
            ?.filter((skill) =>
              skill.tags_content
                .toLowerCase()
                .includes(skillInput.toLowerCase())
            )
            .map((skill) => (
              <>
                {skillInput !== "" && (
                  <li
                    key={skill.tag_id}
                    className="list-group-item list-group-item-action ms-2 mr-2"
                    onClick={() => handleAddSkill(skill)}
                  >
                    {skill.tags_content}
                  </li>
                )}
              </>
            ))}
        </ul>
        <div className="mt-2">
          {newPost.require_skill.map((skill) => (
            <span
              key={skill.tag_id}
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
      <div className="row mb-3">
        <div className="">
          <label htmlFor="postTitle" className="form-label">
            Ngôn ngữ
          </label>
          <input
            type="text"
            className="form-control"
            id="postTitle"
            placeholder="Nhập yêu cầu khác"
            value={languageInput}
            onChange={handleLanguageInputChange}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                languageOptions.includes(languageInput)
              ) {
                e.preventDefault();
                handleAddLanguage(languageInput);
              }
            }}
          />
        </div>
        <ul className="list-group">
          {lang
            ?.filter((language) =>
              language.metric_display
                .toLowerCase()
                .includes(languageInput.toLowerCase())
            )
            .map((language) => (
              <>
                {languageInput !== "" && (
                  <li
                    key={language.language_id}
                    className="list-group-item list-group-item-action ms-2 mr-2"
                    onClick={() => handleAddLanguage(language)}
                  >
                    {language.metric_display}
                  </li>
                )}
              </>
            ))}
        </ul>
        <div className="mt-2">
        {newPost.require_language.map((language, index) => (
            <span
              key={index}
              className="badge bg-primary me-2"
              style={{ cursor: "pointer" }}
              onClick={() => handleRemoveLanguage(language)}
            >
              {language.metric_display}{" "}
              <span className="ms-1">&times;</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
