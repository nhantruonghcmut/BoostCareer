import ConfirmDeleteModal from "../../_component/ui/ConfirmDeleteModal";
import JobPostModal from "./JobPostModal";
import JobPostsTable from "./JobPostsTable";
import { useEffect, useState } from "react";
import {
  useGetIndustriesQuery,
  useGetJobFunctionQuery,
  useGetCitiesQuery,
  useGetLanguagesQuery,
  useGetTagsQuery,
  useGetEducationQuery,
} from "../../../redux_toolkit/CategoryApi.js"; //useGetBenefitsQuery, useGetNationsQuery,useGetLevelsQuery,  useGetScalesQuery,useGetDistrictsQuery,
import { toast } from "react-toastify";
import { validateField } from "../../../utils/validateField";

import {
  useGetJobByUserQuery,
  useAddJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
} from "../../../redux_toolkit/employerApi.js";
import { createJobPostDraft, resetSavedJobPostDraft } from "./jobPostDraft";

export default function EmployerPost() {
  const [deletePostByUser] = useDeleteJobMutation();
  const [postNewWork] = useAddJobMutation();
  const [editPostByUser] = useUpdateJobMutation();
  const { data: tags } = useGetTagsQuery();
  const { data: jobFunction } = useGetJobFunctionQuery();
  const { data: industry } = useGetIndustriesQuery();
  const { data: city } = useGetCitiesQuery(84);
  const { data: edu } = useGetEducationQuery();
  const { data: lang } = useGetLanguagesQuery();
  const { data } = useGetJobByUserQuery();
  const postsByUser = data?.jobs || [];
  const [isAddPost, setIsAddPost] = useState(true);

  const [newPost, setNewPost] = useState(createJobPostDraft);

  const [skillInput, setSkillInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");

  const handleSkillInputChange = (e) => {
    setSkillInput(e.target.value);
  };

  const handleLanguageInputChange = (e) => {
    setLanguageInput(e.target.value);
  };

  const handleAddSkill = (skill) => {
    if (!newPost.require_skill.includes(skill)) {
      setNewPost((prev) => ({
        ...prev,
        require_skill: [...prev.require_skill, skill],
      }));
    }
    setSkillInput("");
  };

  const handleAddLanguage = (language) => {
    if (!newPost.require_language.includes(language)) {
      setNewPost((prev) => ({
        ...prev,
        require_language: [...prev.require_language, language],
      }));
    }
    setLanguageInput("");
  };

  const handleRemoveSkill = (skill) => {
    setNewPost((prev) => ({
      ...prev,
      require_skill: prev.require_skill.filter((s) => s !== skill),
    }));
  };

  const handleRemoveLanguage = (language) => {
    setNewPost((prev) => ({
      ...prev,
      require_language: prev.require_language.filter((l) => l !== language),
    }));
  };

  const handleAddPost = async () => {
    try {
      const processedData = {
        ...newPost,
        require_skill: newPost.require_skill.map((skill) =>
          typeof skill === "object" ? skill.tag_id : skill
        ),
        require_language: newPost.require_language.map((lang) =>
          typeof lang === "object" ? lang.language_id : lang
        ),
        require_certification: newPost.require_certification || [],
      };

      const savePost = isAddPost ? postNewWork : editPostByUser;
      const response = await savePost(processedData);
      if (response?.data?.success) {
        toast.success(isAddPost ? "Thêm bài đăng thành công!" : "Cập nhật  bài đăng thành công!");
        setNewPost(resetSavedJobPostDraft(newPost));
        return true;
      } else {
        toast.error(isAddPost ? "Thêm bài đăng thất bại!" : "Cập nhật bài đăng thất bại!");
      }
    } catch (error) {
      console.error("Error adding/updating post:", error);
      if (isAddPost) {
        toast.error("Thêm bài đăng thất bại!");
      } else {
        toast.error("Cập nhật bài đăng thất bại!");
      }
    }
    return false;
  };

  const [postID, setPostID] = useState(0);

  const handleDeletePost = async () => {
    try {
      // Kiểm tra postID hợp lệ
      if (!postID) {
        toast.error("Không xác định được bài đăng cần xóa!");
        return;
      }

      console.log("Đang xóa bài đăng:", postID);

      // Gửi request xóa với tham số đúng
      const response = await deletePostByUser({
        job_id: postID, // Đảm bảo tên field khớp với API
      });

      if (response?.data?.success) {
        toast.success("Xóa bài đăng thành công!");

        // Đặt lại postID sau khi xóa thành công
        setPostID(0);
      } else {
        toast.error(`Xóa bài đăng thất bại! ${response?.data?.message || ""}`);
      }
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error(
        "Xóa bài đăng thất bại: " + (error.message || "Lỗi không xác định")
      );
    }
  };

  const handleExtendDays = async (job_id, date_expi, days) => {
    try {
      const exp_date = new Date(date_expi);
      const newExpDate = new Date(exp_date);
      newExpDate.setDate(exp_date.getDate() + days);
      const formattedDate =
        newExpDate.getFullYear() +
        "-" +
        String(newExpDate.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(newExpDate.getDate()).padStart(2, "0") +
        " " +
        String(newExpDate.getHours()).padStart(2, "0") +
        ":" +
        String(newExpDate.getMinutes()).padStart(2, "0") +
        ":" +
        String(newExpDate.getSeconds()).padStart(2, "0");
      const response = await editPostByUser({
        job_id: job_id,
        date_expi: formattedDate,
      });
      if (response?.data?.success) {
        toast.success("Cập nhật trạng thái bài đăng thành công!");
      } else {
        toast.error("Cập nhật trạng thái bài đăng thất bại!");
      }
    } catch (error) {
      console.error("Error updating post status:", error);
      toast.error("Cập nhật trạng thái bài đăng thất bại!");
    }
  };

  const handleShowHide = async (job_id, status) => {
    try {
      const response = await editPostByUser({
        job_id: job_id,
        status_: status,
      });
      if (response?.data?.success) {
        toast.success("Cập nhật trạng thái bài đăng thành công!");
      } else {
        toast.error("Cập nhật trạng thái bài đăng thất bại!");
      }
    } catch (error) {
      console.error("Error updating post status:", error);
      toast.error("Cập nhật trạng thái bài đăng thất bại!");
    }
  };

  const handleEditPost = (post) => {
    setNewPost({
      ...newPost,
      job_id: post.job_id,
      title: post.title,
      industry_id: post.industry_id,
      job_function_id: post.job_function_id,
      quantity: post.quantity,
      salary_min: post.salary_min,
      salary_max: post.salary_max,
      describle: post.describle,
      require_experience: post.require_experience
        ? post.require_experience
        : [],
      more_requirements: post.more_requirements,
      require_skill: post.job_skills
        ? post.job_skills.map((s) => ({
            tag_id: s.skill_id,
            tags_content: s.skill_name,
          }))
        : [],
      require_language: post.languages ?? [],
      working_time: post.working_time,
      working_type: post.working_type ?? "full-time",
      require_gender: post.require_gender ?? "Không yêu cầu",
      require_marital_status: post.require_marital_status ?? "Không yêu cầu",
      require_age_min: post.require_age_min,
      require_age_max: post.require_age_max,
      address: post.address,
      work_location: post.city_id,
    });
    setIsAddPost(false);
  };

  //Validate post
  const [validPost, setValidPost] = useState(false);
  const [errorsPost, setErrorsPost] = useState({
    title: "",
    working_time: "",
    work_location: "",
    address: "",
    describle: "",
  });
  const handleBlurPost = (e) => {
    const { name, value } = e.target;
    const errorMessage = validateField(name, value);
    setErrorsPost((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
    }));
  };
  useEffect(() => {
    const requiredFields = [
      "title",
      "working_time",
      "work_location",
      "address",
      "describle",
    ];

    const allFieldsFilled = requiredFields.every(
      (field) => newPost[field] && newPost[field].toString().trim() !== ""
    );

    const noErrors = Object.values(errorsPost).every((err) => err === "");

    setValidPost(allFieldsFilled && noErrors);
  }, [newPost, errorsPost]);

  return (
    <>
      <JobPostModal
        newPost={newPost}
        setNewPost={setNewPost}
        handleBlurPost={handleBlurPost}
        errorsPost={errorsPost}
        industry={industry}
        jobFunction={jobFunction}
        edu={edu}
        skillInput={skillInput}
        handleSkillInputChange={handleSkillInputChange}
        handleAddSkill={handleAddSkill}
        tags={tags}
        handleRemoveSkill={handleRemoveSkill}
        languageInput={languageInput}
        handleLanguageInputChange={handleLanguageInputChange}
        handleAddLanguage={handleAddLanguage}
        lang={lang}
        handleRemoveLanguage={handleRemoveLanguage}
        city={city}
        handleAddPost={handleAddPost}
        validPost={validPost}
        isAddPost={isAddPost}
      />
      <ConfirmDeleteModal id="confirmDeletePostModal" onConfirm={handleDeletePost} />

      <div>
        <div className="bg-light rounded-2 me-2 my-2 p-2">
          <h3>Quản lý tin tuyển dụng</h3>
        </div>

        <button
          className="btn btn-success float-end me-3 my-2"
          data-bs-toggle="modal"
          data-bs-target="#addPostModal"
          onClick={() => {
            setIsAddPost(true);
            setNewPost(createJobPostDraft());
          }}
        >
          + Đăng tin tuyển dụng
        </button>

        <div className="bg-light rounded-2 me-2 my-2 p-2">
          <JobPostsTable
            postsByUser={postsByUser}
            onEdit={handleEditPost}
            onExtend={handleExtendDays}
            onToggleVisibility={handleShowHide}
            onDelete={setPostID}
          />
        </div>
      </div>
    </>
  );
}
