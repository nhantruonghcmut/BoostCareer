import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useGetJobSearchQuery } from "../../../redux_toolkit/guestApi";
import { useSelector } from "react-redux";
import {
  useGetCitiesQuery,
  useGetIndustriesQuery,
  useGetJobFunctionQuery,
  useGetBenefitsQuery,
  useGetLevelsQuery,
  useGetTagsQuery,
} from "../../../redux_toolkit/CategoryApi";
import {
  useGetJobsavingQuery,
  useAddJobSavingMutation,
  useDeleteJobSavingMutation,
} from "../../../redux_toolkit/jobseekerApi.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import TitleComponent from "../../_component/ui/TitleComponent.js";
import { toast } from "react-toastify";

import JobSearchFilters from "./search/JobSearchFilters.js";
import JobSearchResults from "./search/JobSearchResults.js";
import JobSearchPagination from "./search/JobSearchPagination.js";

const EMPTY_JOBS = [];

const JobListing = () => {
  const navigate = useNavigate();
  const [addJobSaving] = useAddJobSavingMutation();
  const [deleteJobSaving] = useDeleteJobSavingMutation();

  const { user } = useSelector((state) => state.auth);
  const { data: listsaving } = useGetJobsavingQuery({ skip: !user });
  useGetBenefitsQuery();
  const { data: levels } = useGetLevelsQuery();
  const { data: tags } = useGetTagsQuery();
  const [searchParams] = useSearchParams();
  const titleFromUrl = searchParams.get("title");
  // Lấy skill_id từ URL
  const skillIdFromUrl = searchParams.get("skill_id");

  const [tempFilter, setTempFilter] = useState(() => {
    // Xử lý skill_id từ URL nếu có
    const initialSkills = [];
    if (skillIdFromUrl) {
      try {
        const skillId = parseInt(skillIdFromUrl);
        if (!isNaN(skillId)) {
          initialSkills.push(skillId);
        }
      } catch (e) {
        console.error("Lỗi khi chuyển đổi skill_id từ URL:", e);
      }
    }

    return {
      title: titleFromUrl || "",
      industry_id: "",
      job_function_id: "",
      work_location: "",
      salary_expect: "",
      level_id: "",
      working_type: "",
      skills: initialSkills,
      require_experience: "",
      active_page: 1,
      paging_size: 10,
    };
  });

  const [filter, setFilter] = useState({
    ...tempFilter,
  });

  const applyFilters = () => {
    // Khi áp dụng bộ lọc mới, luôn đặt lại trang về 1
    setFilter({ ...tempFilter, active_page: 1 });
  };

  const { data: cities } = useGetCitiesQuery(84);
  const { data: industries } = useGetIndustriesQuery();
  const { data: jobFunctions } = useGetJobFunctionQuery();
  const { data, isLoading } = useGetJobSearchQuery(filter);
  const { jobs = EMPTY_JOBS, totalWorksPages = 1, total_count = 0 } = data || {};

  const [processedJobs, setProcessedJobs] = useState([]);
  useEffect(() => {
    if (jobs) {
      const listsavingids = listsaving?.map((item) => item.job_id) || [];
      const updatedJobs = jobs.map((item) => ({
        ...item,
        is_saved: listsavingids.includes(item.job_id),
      }));
      setProcessedJobs(updatedJobs);
    }
  }, [listsaving, jobs]);

  const handleSaveJob = async (jobId) => {
    try {
      const response = await addJobSaving({
        job_id: jobId,
      });
      if (response?.data?.success) {
        toast.success("Lưu việc làm thành công!");
      } else {
        console.error("Lưu việc làm thất bại!");
      }
    } catch (error) {
      console.error("Error saving job:", error);
    }
  };
  const handleRemoveSaveJob = async (jobId) => {
    try {
      const response = await deleteJobSaving({
        job_id: jobId,
      });
      if (response?.data?.success) {
        toast.success("Xóa việc làm khỏi danh sách lưu thành công!");
      } else {
        console.error("Xóa việc làm khỏi danh sách lưu thất bại!");
      }
    } catch (error) {
      console.error("Error removing saved job:", error);
    }
  };

  useEffect(() => {
    if (user?.role === 2) {
      toast.error("Vui lòng đăng nhập vai trò người tìm việc!");
      navigate("/");
    }
  }, [navigate, user]);

  useEffect(() => {
    if (titleFromUrl) {
      setFilter((prevFilter) => ({
        ...prevFilter,
        title: titleFromUrl,
        active_page: 1,
      }));
    }
  }, [titleFromUrl]);

  // Xử lý khi skill_id thay đổi trong URL  // Xử lý khi skill_id từ URL thay đổi - đã tự động đưa vào state ban đầu rồi
  useEffect(() => {
    // skill_id đã được xử lý trong state ban đầu, không cần làm gì thêm
    if (skillIdFromUrl) {
      console.log("Đã bắt được skill_id từ URL:", parseInt(skillIdFromUrl));
    }
  }, [skillIdFromUrl]);


  // Log filter khi có thay đổi để kiểm tra
  useEffect(() => {
    if (filter.skills.length > 0) {
      console.log("Đang tìm công việc với các kỹ năng:", filter.skills);
    }
  }, [filter]);

  const handleSortChange = (sortBy) => {
    setTempFilter((prev) => ({ ...prev, sort_by: sortBy }));
    setFilter((prev) => ({ ...prev, sort_by: sortBy }));
  };

  const handlePreviousPage = () => {
    if (filter.active_page > 1) {
      setFilter((prev) => ({ ...prev, active_page: prev.active_page - 1 }));
    }
  };

  const handleNextPage = () => {
    if (filter.active_page < totalWorksPages) {
      setFilter((prev) => ({ ...prev, active_page: prev.active_page + 1 }));
    }
  };

  const handlePageChange = (page) => {
    setFilter((prev) => ({ ...prev, active_page: page }));
  };

  return (
    <>
      <TitleComponent
        title={"Danh Sách Việc Làm"}
        description={"Bắt đầu hành trình sự nghiệp của bạn ngay hôm nay!"}
      />
      <div className="container-fluid p-3 mt-3">
        {/* Breadcrumb đơn giản */}
        <nav aria-label="breadcrumb mb-3">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <NavLink to="/">Trang chủ</NavLink>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Danh sách việc làm
            </li>
          </ol>
        </nav>

        <div className="row">
          <JobSearchFilters
            tempFilter={tempFilter}
            setTempFilter={setTempFilter}
            applyFilters={applyFilters}
            cities={cities}
            industries={industries}
            jobFunctions={jobFunctions}
            levels={levels}
            tags={tags}
          />

          <div className="col-lg-9">
            <JobSearchResults
              pageSize={filter.paging_size}
              totalCount={total_count}
              sortBy={filter.sort_by}
              onSortChange={handleSortChange}
              isLoading={isLoading}
              processedJobs={processedJobs}
              handleSaveJob={handleSaveJob}
              handleRemoveSaveJob={handleRemoveSaveJob}
            />
            <JobSearchPagination
              activePage={filter.active_page}
              totalWorksPages={totalWorksPages}
              onPrevious={handlePreviousPage}
              onNext={handleNextPage}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default JobListing;
