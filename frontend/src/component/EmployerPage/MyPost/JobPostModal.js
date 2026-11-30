import BootstrapModal from "../../_component/ui/BootstrapModal";
import JobDetailsFields from "./JobDetailsFields";
import JobSkillsFields from "./JobSkillsFields";
import JobRequirementsFields from "./JobRequirementsFields";
import JobLocationFields from "./JobLocationFields";

export default function JobPostModal({
  newPost,
  setNewPost,
  handleBlurPost,
  errorsPost,
  industry,
  jobFunction,
  edu,
  skillInput,
  handleSkillInputChange,
  handleAddSkill,
  tags,
  handleRemoveSkill,
  languageInput,
  handleLanguageInputChange,
  handleAddLanguage,
  lang,
  handleRemoveLanguage,
  city,
  handleAddPost,
  validPost,
  isAddPost,
}) {
  return (
    <BootstrapModal id="addPostModal" title="Thêm Bài Đăng" onSubmit={handleAddPost}>
      <div className="modal-body">
        <JobDetailsFields
          newPost={newPost}
          setNewPost={setNewPost}
          handleBlurPost={handleBlurPost}
          errorsPost={errorsPost}
          industry={industry}
          jobFunction={jobFunction}
          edu={edu}
        />
        <JobSkillsFields
          skillInput={skillInput}
          handleSkillInputChange={handleSkillInputChange}
          handleAddSkill={handleAddSkill}
          tags={tags}
          newPost={newPost}
          handleRemoveSkill={handleRemoveSkill}
          languageInput={languageInput}
          handleLanguageInputChange={handleLanguageInputChange}
          handleAddLanguage={handleAddLanguage}
          lang={lang}
          handleRemoveLanguage={handleRemoveLanguage}
        />
        <JobRequirementsFields
          newPost={newPost}
          setNewPost={setNewPost}
        />
        <JobLocationFields
          newPost={newPost}
          setNewPost={setNewPost}
          handleBlurPost={handleBlurPost}
          errorsPost={errorsPost}
          city={city}
        />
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
          onClick={handleAddPost}
          disabled={!validPost}
        >
          {isAddPost === true ? "Đăng bài" : "Cập nhật bài đăng"}
        </button>
      </div>
    </BootstrapModal>
  );
}
