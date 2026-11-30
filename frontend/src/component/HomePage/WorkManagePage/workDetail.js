import { useEffect, useState } from "react";
import { useParams, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import AIAnalysisModal from "../../_component/ui/AIAnalysisModal";
import {
  useGetJobDetailQuery,
  useGetRelatedJobsQuery,
} from "../../../redux_toolkit/guestApi.js";
import {
  useAddJobApplyMutation,
  useDeleteJobSavingMutation,
  useAddJobSavingMutation,
  useGetJobApplyQuery,
  useGetJobsavingQuery,
  useGetAI_scoreQuery,
  useGetAI_AnalyzeQuery,
} from "../../../redux_toolkit/jobseekerApi.js";
import TitleComponent from "../../_component/ui/TitleComponent.js";
import { toast } from "react-toastify";
import LoginModal from "../../_component/ui/LoginModal.js";
import JobHeader from "./detail/JobHeader";
import JobInformation from "./detail/JobInformation";
import JobSidebar from "./detail/JobSidebar";

export default function WorkDetail() {
  const { user } = useSelector((state) => state.auth);
  const { id } = useParams();
  const [addJobApply] = useAddJobApplyMutation();
  const [addJobSaving] = useAddJobSavingMutation();
  const [deleteJobSaving] = useDeleteJobSavingMutation();

  const { data: postDetail } = useGetJobDetailQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const skipUserQueries = !user?.id;
  const jobApplyResult = useGetJobApplyQuery(undefined, { skip: skipUserQueries });
  const jobSavingResult = useGetJobsavingQuery(undefined, { skip: skipUserQueries });
  const aiScoreResult = useGetAI_scoreQuery({ job_id: id }, { skip: skipUserQueries });
  const aiAnalyzeResult = useGetAI_AnalyzeQuery({ job_id: id }, {
    skip: skipUserQueries,
    pollingInterval: 0,
    refetchOnMountOrArgChange: true,
    refetchOnReconnect: true,
  });
  const relatedJobsResult = useGetRelatedJobsQuery(id);

  const jobApply = jobApplyResult.data || [];
  const jobSaving = jobSavingResult.data || [];
  const aiScore = aiScoreResult.data || 0;
  const relatedJobs = relatedJobsResult.data || [];
  const isLoadingRelatedJobs = relatedJobsResult.isLoading;
  const isLoadingAiAnalyze = aiAnalyzeResult.isLoading;
  const aiAnalyzeError = aiAnalyzeResult.error;

  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [analysisData, setAnalysisData] = useState(aiAnalyzeResult.data || {});
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);

  const handleOpenAnalysisModal = () => {
    setIsAnalysisLoading(isLoadingAiAnalyze);
    setShowAnalysisModal(true);
  };

  const handleCloseAnalysisModal = () => {
    setShowAnalysisModal(false);
  };

  const handleSaveJob = async () => {
    try {
      if (user?.role === 3) {
        // Check if jobSaving is an array before using .some()
        if (
          Array.isArray(jobSaving) &&
          jobSaving.some((item) => item.job_id === postDetail?.job_id)
        ) {
          toast.error("Bạn đã lưu công việc này rồi!");
          return;
        }
        const response = await addJobSaving({
          job_id: postDetail?.job_id,
        }).unwrap();
        if (response?.success) {
          toast.success("Lưu công việc thành công!");
        } else {
          toast.error("Lưu công việc thất bại!");
        }
      } else {
        toast.error("Vui lòng đăng nhập để lưu công việc!");
      }
    } catch (error) {
      console.error("Error saving job:", error);
      toast.error("Đã xảy ra lỗi khi lưu việc làm!");
    }
  };

  const handleDeleteJobSaving = async () => {
    try {
      if (user?.role === 3) {
        // Check if jobSaving is an array before using .some()
        if (
          !Array.isArray(jobSaving) ||
          !jobSaving.some((item) => item.job_id === postDetail?.job_id)
        ) {
          toast.error("Bạn chưa lưu công việc này!");
          return;
        }
        const response = await deleteJobSaving({
          job_id: postDetail?.job_id,
        }).unwrap();
        if (response?.success) {
          toast.success("Xóa công việc thành công!");
        } else {
          toast.error("Xóa công việc thất bại!");
        }
      } else {
        toast.error("Vui lòng đăng nhập để xóa công việc!");
      }
    } catch (error) {
      console.error("Error deleting job saving:", error);
      toast.error("Đã xảy ra lỗi khi xóa việc làm!");
    }
  };

  const handleApplyJob = async () => {
    try {
      if (user?.role === 3) {
        if (
          !Array.isArray(jobApply) ||
          jobApply?.some((item) => item.job_id === postDetail?.job_id)
        ) {
          toast.error("Bạn đã ứng tuyển công việc này rồi!");
          return;
        }
        const response = await addJobApply({
          job_id: postDetail?.job_id,
        }).unwrap();
        if (response?.success) {
          toast.success("Ứng tuyển thành công!");
        } else {
          toast.error("Ứng tuyển thất bại!");
        }
      } else {
        toast.error("Vui lòng đăng nhập để ứng tuyển!");
      }
    } catch (error) {
      console.error("Error applying for job:", error);
      toast.error("Đã xảy ra lỗi khi ứng tuyển!");
    }
  };


  useEffect(() => {
    if (user?.role === 3 && postDetail) {
      const isSaved = Array.isArray(jobSaving) &&
        jobSaving.some((item) => item.job_id === postDetail?.job_id);
      if (saved !== isSaved) setSaved(isSaved);

      const isApplied = Array.isArray(jobApply) &&
        jobApply.some((item) => item.job_id === postDetail?.job_id);
      if (applied !== isApplied) setApplied(isApplied);
    }
  }, [user, jobSaving, jobApply, postDetail]);

  useEffect(() => {
    // Cập nhật dữ liệu phân tích khi nhận được từ API
    if (aiAnalyzeResult.data && (JSON.stringify(analysisData) !== JSON.stringify(aiAnalyzeResult.data))) {
      setAnalysisData(aiAnalyzeResult.data);
    }

    // Cập nhật trạng thái loading
    setIsAnalysisLoading(isLoadingAiAnalyze);

    // Hiển thị thông báo lỗi nếu có
    if (aiAnalyzeError) {
      console.error("Lỗi khi lấy phân tích AI:", aiAnalyzeError);
    }

  }, [aiAnalyzeResult.data, isLoadingAiAnalyze, aiAnalyzeError]);

  return (
    <>
      <LoginModal />
      <AIAnalysisModal
        show={showAnalysisModal}
        handleClose={handleCloseAnalysisModal}
        analyze={analysisData}
        score={aiScore}
        isLoading={isAnalysisLoading}
        error={aiAnalyzeError}
      />
      <TitleComponent title={"Chi Tiết Việc Làm"} description={""} />
      <div className="container my-5">
        <nav aria-label="breadcrumb mt-3">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <NavLink to="/">Trang chủ</NavLink>
            </li>
            <li className="breadcrumb-item">
              <NavLink to="/post">Danh sách việc làm</NavLink>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Thông tin việc làm
            </li>
          </ol>
        </nav>

        <div className="row">
          {/* Left Column */}
          <div className="col-lg-8 mb-4">
            <div className="card">
              <div className="card-body">
                <JobHeader
                  postDetail={postDetail}
                  isJobseeker={user?.role === 3}
                  applied={applied}
                  saved={saved}
                  onApply={handleApplyJob}
                  onSave={handleSaveJob}
                  onUnsave={handleDeleteJobSaving}
                  aiScore={aiScore}
                  onOpenAnalysis={handleOpenAnalysisModal}
                  loadingAnalysis={isLoadingAiAnalyze}
                />
                <hr />
                <JobInformation postDetail={postDetail} />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <JobSidebar
            postDetail={postDetail}
            isLoadingRelatedJobs={isLoadingRelatedJobs}
            relatedJobs={relatedJobs}
          />
        </div>
      </div>
    </>
  );
}
