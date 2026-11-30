import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
  useAddItemProfileMutation,
  useDeleteItemProfileMutation,
  useUpdateItemProfileMutation,
  useGetItemProfileQuery,
} from "../../../redux_toolkit/jobseekerApi.js";
import {
  useGetLanguagesQuery,
  useGetEducationQuery,
  useGetTagsQuery,
} from "../../../redux_toolkit/CategoryApi.js";
import formatDateToDDMMYYYY from "../../../utils/formatDate.js";
import { validateField } from "../../../utils/validateField";
import CareerTargetModal from "./cvModals/CareerTargetModal";
import ExperienceModal from "./cvModals/ExperienceModal";
import EducationModal from "./cvModals/EducationModal";
import ProjectModal from "./cvModals/ProjectModal";
import SkillModal from "./cvModals/SkillModal";
import LanguageModal from "./cvModals/LanguageModal";
import CertificationModal from "./cvModals/CertificationModal";
import DeleteProfileItemModal from "./cvModals/DeleteProfileItemModal";

const formatDateForInput = (dateString) => {
  if (!dateString) return "";

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return ""; // Invalid date

    // Thêm offset múi giờ để đảm bảo ngày được hiển thị đúng
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error("Error formatting date:", error);
    return "";
  }
};
export default function YourCVwithUs() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { data: userInformation } = useGetItemProfileQuery({
    type: "Basic"
  });
  const { data: listExp } = useGetItemProfileQuery({
    type: "experience"
  });
  const { data: listEducation } = useGetItemProfileQuery({
    type: "education"
  });
  const { data: listProject } = useGetItemProfileQuery({
    type: "project"
  });
  const { data: listSkill } = useGetItemProfileQuery({
    type: "skill"
  });
  const { data: listLanguage } = useGetItemProfileQuery({
    type: "language"
  });
  const { data: listCertification } = useGetItemProfileQuery({
    type: "certification"
  });
  const [addItemProfile] = useAddItemProfileMutation();
  const [deleteItemProfile] = useDeleteItemProfileMutation();
  // const [updateProfileItem] = useUpdateItemProfileMutation();
  const [updateItemProfile, { isLoading: isUpdatingJob }] =
    useUpdateItemProfileMutation();
  const { data: edu } = useGetEducationQuery();
  const { data: tags } = useGetTagsQuery();
  const { data: lang } = useGetLanguagesQuery();
  const [experience, setExperience] = useState({
    profile_experience_id: "deCheckValidation",
    exp_title: "",
    exp_company: "",
    exp_from: "",
    exp_to: "",
    exp_description: "",
  });

  const [education, setEducation] = useState({
    profile_education_id: "deCheckValidation",
    major: "",
    school: "",
    from_: "",
    to_: "",
    education_id: "1",
  });

  const [dataDeleteModal, setDataDeleteModal] = useState({
    type: "",
    data: {},
  });

  const [careerTarget, setCareerTarget] = useState(
    userInformation?.career_target || ""
  );

  const [project, setProject] = useState({
    project_name: "",
    project_from: "",
    project_to: "",
    project_description: "",
  });

  const [skillInput, setSkillInput] = useState("");
  const [skillAdd, setSkillAdd] = useState([]);

  const [languageInput, setLanguageInput] = useState("");
  const skillAdd_ID = [];
  skillAdd.forEach((item) => {
    skillAdd_ID.push(item.tag_id);
  });
  const [languageAdd, setLanguageAdd] = useState([]);

  const [certification, setCertification] = useState({
    profile_certifications_id: "deCheckValidation",
    certifications: "",
    month_: "",
  });

  const [modalUpdateID, setModalUpdateID] = useState("");

  const [isAdd, setIsAdd] = useState(true);

  const handleUpdateCarreerTarget = async () => {
    try {
      const responese = await updateItemProfile({
        type: "Basic",
        data: {
          career_target: careerTarget,
        },
      }).unwrap();
      if (responese?.success) {
        toast.success("Cập nhật mục tiêu nghề nghiệp thành công!");
      } else {
        toast.error("Cập nhật mục tiêu nghề nghiệp thất bại!");
      }
    } catch (error) {
      console.error("Error adding Carreer Target:", error);
      toast.error("Update Carreer Target thất bại!");
    }
  };

  const handleAddExperience = async (e) => {
    e.preventDefault(); // Ngăn chặn hành vi mặc định của form
    let newErrors = {};
    let hasError = false;

    // Validate both username and password
    Object.keys(experience).forEach((key) => {
      const error = validateField(key, experience[key]);
      if (error) {
        hasError = true;
      }
      newErrors[key] = error;
    });
    setErrorsExperience(newErrors);
    if (hasError) {
      toast.error("Vui lòng nhập đầy đủ các trường!"); // Prevent submission if there are validation errors
    }

    try {
      if (isAdd) {
        await addItemProfile({
          type: "experience",
          data: { ...experience },
        }).unwrap();
        toast.success("Thêm Experience thành công!");
      } else {
        await updateItemProfile({
          type: "experience",
          data: {...experience },
        }).unwrap();
        toast.success("Update Experience thành công!");
      }

      setExperience({
        profile_experience_id: "deCheckValidation",
        exp_title: "",
        exp_company: "",
        exp_from: "",
        exp_to: "",
        exp_description: "",
      });
    } catch (error) {
      console.error("Error adding experience:", error);
      toast.error("Thêm kinh nghiệm thất bại!");
    }
  };

  const handleAddEducation = async (e) => {
    e.preventDefault(); // Ngăn chặn hành vi mặc định của form
    let newErrors = {};
    let hasError = false;

    Object.keys(education).forEach((key) => {
      const error = validateField(key, education[key]);
      if (error) {
        hasError = true;
      }
      newErrors[key] = error;
    });
    setErrorsEducation(newErrors);
    if (hasError) {
      toast.error("Vui lòng nhập đầy đủ các trường!"); // Prevent submission if there are validation errors
    }

    try {
      if (isAdd) {
        await addItemProfile({
          type: "education",
          data: { ...education },
        }).unwrap();
        toast.success("Thêm Education thành công!");
      } else {
        await updateItemProfile({
          type: "education",
          data: {  ...education },
        }).unwrap();
        toast.success("Update Education thành công!");
      }
      setEducation({
        profile_education_id: "deCheckValidation",
        major: "",
        school: "",
        from_: "",
        to_: "",
        education_id: "1",
      });
    } catch (error) {
      console.error("Error adding education:", error);
      toast.error("Thêm học vấn thất bại!");
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault(); // Ngăn chặn hành vi mặc định của form
    let newErrors = {};
    let hasError = false;

    Object.keys(project).forEach((key) => {
      const error = validateField(key, project[key]);
      if (error) {
        hasError = true;
      }
      newErrors[key] = error;
    });
    setErrorsProject(newErrors);
    if (hasError) {
      toast.error("Vui lòng nhập đầy đủ các trường!"); // Prevent submission if there are validation errors
    }

    try {
      if (isAdd) {
        await addItemProfile({
          type: "project",
          data: { ...project },
        }).unwrap();
        toast.success("Thêm Project thành công!");
      } else {
        await updateItemProfile({
          type: "project",
          data: { ...project },
        }).unwrap();
        toast.success("Update Project thành công!");
      }
      setProject({
        profile_project_id: "deCheckValidation",
        project_name: "",
        project_from: "",
        project_to: "",
        project_description: "",
      });
    } catch (error) {
      console.error("Error adding project:", error);
      toast.error("Thêm project thất bại!");
    }
  };

  const handleRemoveSkill = (skill) => {
    setSkillAdd((prev) => prev.filter((item) => item !== skill));
  };

  const handleAddSkillOptions = (skill) => {
    if (!skillAdd.includes(skill)) {
      setSkillAdd([...skillAdd, skill]);
    }
    setSkillInput("");
  };

  const handleAddSkill = async () => {
    try {
      const skillAdd_ID = [];
      skillAdd.forEach((item) => {
        skillAdd_ID.push(item.tag_id);
      });
      await addItemProfile({
        type: "skill",
        data: {
          values: skillAdd_ID,
        },
      }).unwrap();
      setSkillAdd([]);
      setSkillInput("");
      toast.success("Thêm skill thành công!");
    } catch (error) {
      console.error("Error adding skill:", error);
      toast.error("Thêm skillthất bại!");
    }
  };

  const handleRemoveLanguage = (language) => {
    setLanguageAdd((prev) => prev.filter((item) => item !== language));
  };

  const handleAddLanguageOptions = (language) => {
    if (!languageAdd.includes(language)) {
      setLanguageAdd([...languageAdd, language]);
    }
    setLanguageInput("");
  };

  const handleAddLanguage = async () => {
    try {
      const languageID = [];
      languageAdd.forEach((item) => {
        languageID.push(item.language_id);
      });
      await addItemProfile({
        type: "language",
        data: { values: languageID },
      }).unwrap();
      toast.success("Thêm Language  thành công!");
      setLanguageAdd([]);
      setLanguageInput("");
    } catch (error) {
      console.error("Error adding Language:", error);
      toast.error("Thêm ngoại ngữ thất bại!");
    }
  };

  const handleAddCertification = async (e) => {
    e.preventDefault(); // Ngăn chặn hành vi mặc định của form
    let newErrors = {};
    let hasError = false;

    Object.keys(certification).forEach((key) => {
      const error = validateField(key, certification[key]);
      if (error) {
        hasError = true;
      }
      newErrors[key] = error;
    });
    setErrorsCertification(newErrors);
    if (hasError) {
      toast.error("Vui lòng nhập đầy đủ các trường!"); // Prevent submission if there are validation errors
    }

    try {
      if (isAdd) {
        await addItemProfile({
          type: "certification",
          data: {
            ...certification,
          },
        }).unwrap();
        toast.success("Thêm Certification thành công!");
      } else {
        await updateItemProfile({
          type: "certification",
          data: {
            ...certification,
            // certification đã có profile_certifications_id nhờ bạn đã thêm ở trên
          },
        }).unwrap();
        toast.success("Cập nhật Certification thành công!");
      }

      setCertification({
        profile_certifications_id: "deCheckValidation", // Reset ID khi hoàn thành
        certifications: "",
        month_: "",
      });
    } catch (error) {
      console.error("Error adding Certification:", error);
      toast.error("Thêm chứng chỉ thất bại!");
    }
  };

  const handleDeleteProfileItem = async () => {
    try {
      console.log("dataDeleteModal: ", dataDeleteModal);
      await deleteItemProfile(dataDeleteModal).unwrap();
      toast.success("Xóa thành công!");
    } catch (error) {
      console.error("Error Delete:", error);
      toast.error("Xóa thất bại!");
    }
  };

  //Validate Career Target
  const [validCareerTarget, setValidCareerTarget] = useState(false);
  const [errorsCareerTarget, setErrorsCareerTarget] = useState({
    careerTarget: "",
  });
  const handleBlurCareerTarget = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrorsCareerTarget((prev) => ({
      ...prev,
      [name]: error,
    }));
  };
  useEffect(() => {
    const noErrors = Object.values(errorsCareerTarget).every(
      (err) => err === ""
    );
    setValidCareerTarget(noErrors);
  }, [errorsCareerTarget]);

  //Validate Experience
  const [validExperience, setValidExperience] = useState(false);
  const [errorsExperience, setErrorsExperience] = useState({
    exp_title: "",
    exp_company: "",
    exp_from: "",
    exp_to: "",
    exp_description: "",
  });
  const [expFromTo, setExpFromTo] = useState({
    exp_from: "",
    exp_to: "",
  });

  const handleBlurExperience = (e) => {
    const { name, value } = e.target;
    if (name === "exp_from" || name === "exp_to") {
      setExpFromTo((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    console.log("expFromTo: ", expFromTo);

    const error = validateField(name, value, expFromTo);
    setErrorsExperience((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  useEffect(() => {
    // Enable submit button if no errors and fields are filled
    const allFieldsFilled = Object.values(experience).every(
      (val) => val !== ""
    );
    const noErrors = Object.values(errorsExperience).every((err) => err === "");
    setValidExperience(allFieldsFilled && noErrors);
  }, [experience, errorsExperience]);

  //Validate Education
  const [validEducation, setValidEducation] = useState(false);
  const [errorsEducation, setErrorsEducation] = useState({
    major: "",
    school: "",
    from_: "",
    to_: "",
  });
  const [eduFromTo, setEduFromTo] = useState({
    from_: "",
    to_: "",
  });
  const handleBlurEducation = (e) => {
    const { name, value } = e.target;
    if (name === "from_" || name === "to_") {
      setEduFromTo((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
    const error = validateField(name, value, eduFromTo);
    setErrorsEducation((prev) => ({
      ...prev,
      [name]: error,
    }));
  };
  useEffect(() => {
    // Enable submit button if no errors and fields are filled
    const allFieldsFilled = Object.values(education).every((val) => val !== "");
    const noErrors = Object.values(errorsEducation).every((err) => err === "");
    setValidEducation(allFieldsFilled && noErrors);
  }, [education, errorsEducation]);

  //Validate Project
  const [validProject, setValidProject] = useState(false);
  const [errorsProject, setErrorsProject] = useState({
    project_name: "",
    project_from: "",
    project_to: "",
    project_description: "",
  });
  const [projectFromTo, setProjectFromTo] = useState({
    project_from: "",
    project_to: "",
  });
  const handleBlurProject = (e) => {
    const { name, value } = e.target;
    if (name === "project_from" || name === "project_to") {
      setProjectFromTo((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
    const error = validateField(name, value, projectFromTo);
    setErrorsProject((prev) => ({
      ...prev,
      [name]: error,
    }));
  };
  useEffect(() => {
    // Enable submit button if no errors and fields are filled
    const allFieldsFilled = Object.values(project).every((val) => val !== "");
    const noErrors = Object.values(errorsProject).every((err) => err === "");
    setValidProject(allFieldsFilled && noErrors);
  }, [project, errorsProject]);

  //Validate Certification
  const [validCertification, setValidCertification] = useState(false);
  const [errorsCertification, setErrorsCertification] = useState({
    certifications: "",
    month_: "",
  });
  const handleBlurCertification = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrorsCertification((prev) => ({
      ...prev,
      [name]: error,
    }));
  };
  useEffect(() => {
    // Enable submit button if no errors and fields are filled
    const allFieldsFilled = Object.values(certification).every(
      (val) => val !== ""
    );
    const noErrors = Object.values(errorsCertification).every(
      (err) => err === ""
    );
    setValidCertification(allFieldsFilled && noErrors);
  }, [certification, errorsCertification]);

  return (
    <div style={{ minHeight: 'auto', overflow: 'visible' }}>
      <CareerTargetModal
        careerTarget={careerTarget}
        setCareerTarget={setCareerTarget}
        handleBlurCareerTarget={handleBlurCareerTarget}
        errorsCareerTarget={errorsCareerTarget}
        handleUpdateCarreerTarget={handleUpdateCarreerTarget}
        validCareerTarget={validCareerTarget}
      />

      <ExperienceModal
        handleAddExperience={handleAddExperience}
        experience={experience}
        setExperience={setExperience}
        handleBlurExperience={handleBlurExperience}
        errorsExperience={errorsExperience}
        validExperience={validExperience}
      />

      <EducationModal
        handleAddEducation={handleAddEducation}
        education={education}
        setEducation={setEducation}
        handleBlurEducation={handleBlurEducation}
        errorsEducation={errorsEducation}
        edu={edu}
        validEducation={validEducation}
      />

      <ProjectModal
        handleAddProject={handleAddProject}
        project={project}
        setProject={setProject}
        handleBlurProject={handleBlurProject}
        errorsProject={errorsProject}
        validProject={validProject}
      />

      <SkillModal
        skillInput={skillInput}
        setSkillInput={setSkillInput}
        handleAddSkillOptions={handleAddSkillOptions}
        tags={tags}
        skillAdd={skillAdd}
        handleRemoveSkill={handleRemoveSkill}
        handleAddSkill={handleAddSkill}
      />

      <LanguageModal
        languageInput={languageInput}
        setLanguageInput={setLanguageInput}
        handleAddLanguageOptions={handleAddLanguageOptions}
        lang={lang}
        languageAdd={languageAdd}
        handleRemoveLanguage={handleRemoveLanguage}
        handleAddLanguage={handleAddLanguage}
      />

      <CertificationModal
        handleAddCertification={handleAddCertification}
        certification={certification}
        setCertification={setCertification}
        handleBlurCertification={handleBlurCertification}
        errorsCertification={errorsCertification}
        validCertification={validCertification}
      />

      <DeleteProfileItemModal
        handleDeleteProfileItem={handleDeleteProfileItem}
      />

      <div
        className="container rounded-2 me-2 my-2 p-4 card shadow-sm"
        style={{ maxWidth: "90vw", margin: "0 auto" }}
      >
        <h5 className="fw-bold">Hoàn chỉnh hồ sơ</h5>
        <div className="d-flex justify-content-between align-items-center mt-3">
          <span
            className={
              userInformation?.percent_complete < 50
                ? "text-danger fw-bold"
                : "text-muted"
            }
          >
            Cơ bản
          </span>
          <span
            className={
              userInformation?.percent_complete >= 50 &&
              userInformation?.percent_complete < 80
                ? "text-danger fw-bold"
                : "text-muted"
            }
          >
            Trung bình
          </span>
          <span
            className={
              userInformation?.percent_complete >= 80 &&
              userInformation?.percent_complete < 99
                ? "text-danger fw-bold"
                : "text-muted"
            }
          >
            Tương đối hoàn chỉnh
          </span>
          <span
            className={
              userInformation?.percent_complete >= 99
                ? "text-danger fw-bold"
                : "text-muted"
            }
          >
            Hoàn chỉnh
          </span>
        </div>
        <div className="progress">
          <div
            className="progress-bar"
            role="progressbar"
            style={{ width: `${userInformation.percent_complete}%` }}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {userInformation?.percent_complete}%
          </div>
        </div>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <span className="d-flex justify-content-between">
          <h5 className="fw-bold">Mục tiêu nghề nghiệp</h5>
          <i
            className="bi bi-pencil-square text-primary custom-hover"
            data-bs-toggle="modal"
            data-bs-target="#careerTarget"
          ></i>
        </span>

        <ul>
          {userInformation?.career_target
            ?.split("%00endl")
            ?.map((item, index) => item && <li key={index}>{item}</li>)}
        </ul>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <span className="">
          <h5 className="fw-bold">Kinh nghiệm làm việc</h5>
          <p className="fst-italic">
            Mô tả kinh nghiệm làm việc của bạn càng chi tiết càng tốt
          </p>
          {listExp &&
            listExp?.map((exp, index) => (
              <div
                className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
                key={index}
              >
                <div className="d-flex justify-content-between align-items-center rounded-2">
                  <span className="col-md-3">{exp.exp_title}</span>
                  <span className="col-md-3">{exp.exp_company}</span>
                  <span className="col-md-3">
                    {formatDateToDDMMYYYY(exp.exp_from)} đến{" "}
                    {formatDateToDDMMYYYY(exp.exp_to)}
                  </span>

                  <span className="text-primary text-decoration-none">
                    <i
                      className="bi bi-pencil-square me-2"
                      data-bs-toggle="modal"
                      data-bs-target="#addExperience"
                      onClick={() => {
                        setIsAdd(false);
                        setExperience({
                          ...experience,
                          profile_experience_id: exp.profile_experience_id,
                          exp_title: exp.exp_title,
                          exp_company: exp.exp_company,
                          exp_from: formatDateForInput(exp.exp_from), // Sử dụng formatDateForInput
                          exp_to: formatDateForInput(exp.exp_to), // Sử dụng formatDateForInput
                          exp_description: exp.exp_description,
                        });
                      }}
                    ></i>
                    <i
                      className="bi bi-trash text-danger"
                      data-bs-toggle="modal"
                      data-bs-target="#confirmDeleteModal"
                      onClick={() => {
                        setDataDeleteModal({
                          ...dataDeleteModal,
                          type: "experience",
                          data: {
                            profile_experience_id: exp.profile_experience_id,
                          },
                        });
                      }}
                    ></i>
                  </span>
                </div>
                <p>{exp.exp_description}</p>
              </div>
            ))}
        </span>

        <span
          className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
          data-bs-toggle="modal"
          data-bs-target="#addExperience"
          onClick={() => {
            setIsAdd(true);
            setExperience({
              profile_experience_id: "deCheckValidation",
              exp_title: "",
              exp_company: "",
              exp_from: "",
              exp_to: "",
              exp_description: "",
            });
            // setModalUpdateID("");
            setValidExperience(false);
          }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          <p>Thêm kinh nghiệm làm việc</p>
        </span>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <span className="">
          <h5 className="fw-bold">Học vấn</h5>
          {listEducation &&
            listEducation?.map((edu, index) => (
              <div
                className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
                key={index}
              >
                <div className="d-flex justify-content-between align-items-center rounded-2">
                  <span className="col-md-3">{edu.major}</span>
                  <span className="col-md-2">{edu.education_title}</span>
                  <span className="col-md-3">{edu.school}</span>
                  <span className="col-md-3">
                    {formatDateToDDMMYYYY(edu.from_)} đến{" "}
                    {formatDateToDDMMYYYY(edu.to_)}
                  </span>
                  <span className="text-primary text-decoration-none">
                    <i
                      className="bi bi-pencil-square me-2"
                      data-bs-toggle="modal"
                      data-bs-target="#addEducation"
                      onClick={() => {
                        setIsAdd(false);
                        setEducation({
                          ...education,
                          profile_education_id: edu.profile_education_id,
                          major: edu.major,
                          education_id: edu.education_id,
                          school: edu.school,
                          from_: formatDateForInput(edu.from_), // Sử dụng formatDateForInput
                          to_: formatDateForInput(edu.to_), // Sử dụng formatDateForInput
                        });
                        // setModalUpdateID(2);
                      }}
                    ></i>
                    <i
                      className="bi bi-trash text-danger"
                      data-bs-toggle="modal"
                      data-bs-target="#confirmDeleteModal"
                      onClick={() => {
                        setDataDeleteModal({
                          ...dataDeleteModal,
                          type: "education",
                          data: {
                            profile_education_id: edu.profile_education_id,
                          },
                        });
                      }}
                    ></i>
                  </span>
                </div>
              </div>
            ))}
        </span>

        <span
          className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
          data-bs-toggle="modal"
          data-bs-target="#addEducation"
          onClick={() => {
            setIsAdd(true);
            setEducation({
              profile_education_id: "deCheckValidation",
              major: "",
              school: "",
              from_: "",
              to_: "",
              education_id: "1",
            });
            setModalUpdateID("");
          }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          <p>Thêm học vấn</p>
        </span>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <span className="">
          <h5 className="fw-bold">Dự án</h5>
          <p className="fst-italic">Mô tả dự án để thu hút nhà tuyển dụng</p>
          {listProject &&
            listProject?.map((pro, index) => (
              <div
                className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
                key={index}
              >
                <div className="d-flex justify-content-between align-items-center rounded-2">
                  <span className="col-md-3">{pro.project_name}</span>
                  <span className="col-md-3"></span>
                  <span className="col-md-3">
                    {formatDateToDDMMYYYY(pro.project_from)} đến{" "}
                    {formatDateToDDMMYYYY(pro.project_to)}
                  </span>
                  <span className="text-primary text-decoration-none">
                    <i
                      className="bi bi-pencil-square me-2"
                      data-bs-toggle="modal"
                      data-bs-target="#addProject"
                      onClick={() => {
                        setIsAdd(false);
                        setProject({
                          ...project,
                          profile_project_id: pro.profile_project_id,
                          project_name: pro.project_name,
                          project_from: new Date(pro.project_from)
                            .toISOString()
                            .split("T")[0],
                          project_to: new Date(pro.project_to)
                            .toISOString()
                            .split("T")[0],
                          project_description: pro.project_description,
                        });
                      }}
                    ></i>
                    <i
                      className="bi bi-trash text-danger"
                      data-bs-toggle="modal"
                      data-bs-target="#confirmDeleteModal"
                      onClick={() => {
                        setDataDeleteModal({
                          ...dataDeleteModal,
                          type: "project",
                          data: {
                            profile_project_id: pro.profile_project_id,
                          },
                        });
                      }}
                    ></i>
                  </span>
                </div>
                <p>{pro.project_description}</p>
              </div>
            ))}
        </span>

        <span
          className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
          data-bs-toggle="modal"
          data-bs-target="#addProject"
          onClick={() => {
            setIsAdd(true);
            setProject({
              profile_project_id: "deCheckValidation",
              project_name: "",
              project_from: "",
              project_to: "",
              project_description: "",
            });
            setModalUpdateID("");
          }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          <p>Thêm dự án</p>
        </span>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <h5 className="fw-bold">Kỹ năng</h5>
        <span className="d-flex">
          {listSkill &&
            listSkill?.map((skl, index) => (
              <div key={index}>
                <span
                  key={skl.tag_id}
                  className="badge bg-primary me-2 p-2 m-1"
                  style={{ cursor: "pointer" }}
                  data-bs-toggle="modal"
                  data-bs-target="#confirmDeleteModal"
                  onClick={() => {
                    setDataDeleteModal({
                      ...dataDeleteModal,
                      type: "skill",
                      data: {
                        skill_id: skl.skill_id,
                      },
                    });
                  }}
                >
                  {skl.tags_content} <span className="ms-1">&times;</span>
                </span>
              </div>
            ))}
        </span>

        <span
          className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
          data-bs-toggle="modal"
          data-bs-target="#addSkill"
        >
          <i className="bi bi-plus-circle me-2"></i>
          <p>Thêm kỹ năng</p>
        </span>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <h5 className="fw-bold">Ngoại ngữ</h5>
        <span className="d-flex">
          {listLanguage &&
            listLanguage?.map((lang, index) => (
              <div key={index}>
                <span
                  key={lang.language_id}
                  className="badge bg-primary me-2 p-2 m-1"
                  style={{ cursor: "pointer" }}
                  data-bs-toggle="modal"
                  data-bs-target="#confirmDeleteModal"
                  onClick={() => {
                    setDataDeleteModal({
                      ...dataDeleteModal,
                      type: "language",
                      data: {
                        language_id: lang.language_id,
                      },
                    });
                  }}
                >
                  {lang.metric_display} <span className="ms-1">&times;</span>
                </span>
              </div>
            ))}
        </span>

        <span
          className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
          data-bs-toggle="modal"
          data-bs-target="#addLanguage"
        >
          <i className="bi bi-plus-circle me-2"></i>
          <p>Thêm ngoại ngữ</p>
        </span>
      </div>

      <div className="container rounded-2 me-2 my-2 p-2 card shadow-sm">
        <span className="">
          <h5 className="fw-bold">Chứng chỉ</h5>
          {listCertification &&
            listCertification?.map((cer, index) => (
              <div
                className="bg-light rounded-2 me-2 my-2 p-2 mb-2 shadow-sm custom-hover-4"
                key={index}
              >
                <div className="d-flex justify-content-between align-items-center rounded-2">
                  <span className="col-md-3">{cer.certifications || ""}</span>
                  <span className="col-md-3"></span>
                  <span className="col-md-3">
                    {formatDateToDDMMYYYY(cer.month_)}
                  </span>
                  <span className="text-primary text-decoration-none">
                    <i
                      className="bi bi-pencil-square me-2"
                      data-bs-toggle="modal"
                      data-bs-target="#addCer"
                      onClick={() => {
                        setIsAdd(false);
                        setCertification({
                          ...certification,
                          profile_certifications_id:
                            cer.profile_certifications_id,
                          certifications: cer.certifications,
                          month_: new Date(cer.month_)
                            .toISOString()
                            .split("T")[0],
                        });
                        setModalUpdateID(6);
                      }}
                    ></i>
                    <i
                      className="bi bi-trash text-danger"
                      data-bs-toggle="modal"
                      data-bs-target="#confirmDeleteModal"
                      onClick={() => {
                        setDataDeleteModal({
                          ...dataDeleteModal,
                          type: "certification",
                          data: {
                            profile_certifications_id:
                              cer.profile_certifications_id,
                          },
                        });
                      }}
                    ></i>
                  </span>
                </div>
              </div>
            ))}
        </span>

        <span
          className="d-flex justify-content-start text-primary lh-lg fs-5 ms-5 custom-hover-2"
          data-bs-toggle="modal"
          data-bs-target="#addCer"
          onClick={() => {
            setIsAdd(true); // Thêm dòng này
            setCertification({
              profile_certifications_id: "deCheckValidation", // Thêm dòng này
              certifications: "",
              month_: "",
            });
            // setModalUpdateID(""); // Không cần thiết nếu bạn dùng isAdd
          }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          <p>Thêm chứng chỉ</p>
        </span>
      </div>
    </div>
  );
}
