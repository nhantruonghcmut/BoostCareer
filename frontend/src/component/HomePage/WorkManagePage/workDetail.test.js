import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "react-toastify";
import { useGetJobDetailQuery, useGetRelatedJobsQuery } from "../../../redux_toolkit/guestApi.js";
import {
  useAddJobApplyMutation,
  useAddJobSavingMutation,
  useDeleteJobSavingMutation,
  useGetAI_AnalyzeQuery,
  useGetAI_scoreQuery,
  useGetJobApplyQuery,
  useGetJobsavingQuery,
} from "../../../redux_toolkit/jobseekerApi.js";
import WorkDetail from "./workDetail";

jest.mock("../../../redux_toolkit/guestApi.js", () => ({
  useGetJobDetailQuery: jest.fn(),
  useGetRelatedJobsQuery: jest.fn(),
}));

jest.mock("../../../redux_toolkit/jobseekerApi.js", () => ({
  useAddJobApplyMutation: jest.fn(),
  useAddJobSavingMutation: jest.fn(),
  useDeleteJobSavingMutation: jest.fn(),
  useGetAI_AnalyzeQuery: jest.fn(),
  useGetAI_scoreQuery: jest.fn(),
  useGetJobApplyQuery: jest.fn(),
  useGetJobsavingQuery: jest.fn(),
  useGetFollowingCompanyQuery: () => ({}),
  useAddFollowingCompanyMutation: () => [],
  useDeleteFollowingCompanyMutation: () => [],
}));

jest.mock("../../_component/ui/LoginModal", () => () => null);

jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const job = {
  job_id: 42,
  title: "Kỹ sư phần mềm",
  company_id: 3,
  company_name: "Công ty Sao Mai",
  salary_min: 6500000,
  salary_max: 12000000,
  date_post: "2026-11-01",
  date_expi: "2099-12-01",
  work_location_name: "Hà Nội",
  views: 5,
  describle: "Phát triển ứng dụng%00endl%00endlHỗ trợ triển khai",
  more_requirements: "Tự học tốt",
  company_benefits: [{ benefit_icon: "fa-heart", benefit_name: "Bảo hiểm", benefit_value: "Gói tiêu chuẩn" }],
  languages: [{ language_id: 1, language_name: "Tiếng Anh" }],
  certification: [{ certification: "Chứng chỉ tiếng Anh" }, { certification: "AWS" }],
  job_skills: [{ skill_id: 18, skill_name: "TypeScript" }, { skill_id: 12, skill_name: "SQL" }],
};

const related = {
  job_id: 43,
  title: "Kỹ sư dữ liệu",
  company_id: 4,
  company_name: "Công ty Sao Hôm",
  company_logo: "/fixture/logo.png",
  salary_max: 0,
  salary_min: 0,
  work_location_name: "Đà Nẵng",
};

const jobseeker = { id: 10, role: 3 };
const apply = jest.fn();
const save = jest.fn();
const unsave = jest.fn();

function detailRoute(user = null) {
  const auth = { user, isLogin: Boolean(user) };
  const store = configureStore({ reducer: { auth: () => auth } });
  return (
    <Provider store={store}>
      <MemoryRouter
        initialEntries={["/post-detail/42"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/post-detail/:id" element={<WorkDetail />} />
          <Route path="/jobseeker/profile" element={<div>Profile route fixture</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

function renderDetail(user) {
  return render(detailRoute(user));
}

beforeEach(() => {
  jest.clearAllMocks();
  useGetJobDetailQuery.mockImplementation((id) => ({ currentData: id === "42" ? job : { ...job, ...related } }));
  useGetRelatedJobsQuery.mockImplementation((id) => ({ currentData: id === "42" ? [related] : [] }));
  useGetJobApplyQuery.mockReturnValue({ data: [] });
  useGetJobsavingQuery.mockReturnValue({ data: [] });
  useGetAI_scoreQuery.mockReturnValue({});
  useGetAI_AnalyzeQuery.mockReturnValue({});
  apply.mockReturnValue({ unwrap: async () => ({ success: true }) });
  save.mockReturnValue({ unwrap: async () => ({ success: true }) });
  unsave.mockReturnValue({ unwrap: async () => ({ success: true }) });
  useAddJobApplyMutation.mockReturnValue([apply]);
  useAddJobSavingMutation.mockReturnValue([save]);
  useDeleteJobSavingMutation.mockReturnValue([unsave]);
});

test("renders public details and follows a related-job link without private requests", () => {
  renderDetail();
  expect(useGetJobDetailQuery).toHaveBeenCalledWith("42", { refetchOnMountOrArgChange: true });
  expect(useGetJobApplyQuery).toHaveBeenCalledWith(undefined, { skip: true });
  expect(useGetJobsavingQuery).toHaveBeenCalledWith(undefined, { skip: true });
  expect(useGetAI_AnalyzeQuery).toHaveBeenCalledWith({ job_id: "42" }, expect.objectContaining({ skip: true }));
  expect(screen.getByRole("heading", { name: job.title })).toBeInTheDocument();
  expect(screen.getByText("6 triệu - 12 triệu vnđ")).toBeInTheDocument();
  expect(screen.getByText("01/11/2026")).toBeInTheDocument();
  expect(screen.getByText("Phát triển ứng dụng")).toBeInTheDocument();
  expect(screen.getByText("Hỗ trợ triển khai")).toBeInTheDocument();
  expect(screen.getByText("Bảo hiểm")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "SQL" })).toHaveAttribute("href", "/post?skill_id=12");
  expect(screen.getByRole("button", { name: "Ứng tuyển" })).toHaveAttribute("data-bs-target", "#job-detail-login");
  expect(screen.getByRole("button", { name: "Lưu" })).toHaveAttribute("data-bs-target", "#job-detail-login");
  expect(screen.getByRole("button", { name: "Đăng nhập để xem chi tiết AI phân tích" }))
    .toHaveAttribute("data-bs-target", "#job-detail-login");

  const relatedLink = screen.getByRole("link", { name: related.title });
  expect(relatedLink).toHaveAttribute("href", "/post-detail/43");
  fireEvent.click(relatedLink);
  expect(screen.getByRole("heading", { name: related.title })).toBeInTheDocument();
  expect(useGetRelatedJobsQuery).toHaveBeenCalledWith("43");
  expect(screen.getByText(/không tìm thấy công việc tương tự/)).toBeInTheDocument();
});

test("jobseekers can apply to and save the current job", async () => {
  renderDetail(jobseeker);

  fireEvent.click(screen.getByRole("button", { name: "Ứng tuyển" }));
  fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

  expect(apply).toHaveBeenCalledWith({ job_id: 42 });
  expect(save).toHaveBeenCalledWith({ job_id: 42 });
  await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(2));
  expect(toast.success).toHaveBeenCalledWith("Ứng tuyển thành công!");
  expect(toast.success).toHaveBeenCalledWith("Lưu công việc thành công!");
});

test("prevents duplicate application and lets jobseekers remove an existing saved job", async () => {
  useGetJobApplyQuery.mockReturnValue({ data: [{ job_id: 42 }] });
  useGetJobsavingQuery.mockReturnValue({ data: [{ job_id: 42 }] });
  renderDetail(jobseeker);

  expect(screen.getByRole("button", { name: "Đã ứng tuyển" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Bỏ Lưu" }));
  expect(unsave).toHaveBeenCalledWith({ job_id: 42 });
  await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Xóa công việc thành công!"));
});

test("opens the AI analysis and keeps the action to visit the CV profile", async () => {
  useGetAI_scoreQuery.mockReturnValue({ currentData: 85 });
  useGetAI_AnalyzeQuery.mockReturnValue({
    currentData: { strengths: ["Kinh nghiệm phù hợp"], weaknesses: [], suggestions: [] },
  });
  renderDetail(jobseeker);

  fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết AI phân tích" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("Kinh nghiệm phù hợp")).toBeInTheDocument();
  expect(within(dialog).getByText("Điểm đánh giá độ phù hợp: 85%")).toBeInTheDocument();

  fireEvent.click(within(dialog).getByRole("button", { name: "Cập nhật CV để tăng điểm phù hợp" }));
  expect(screen.getByText("Profile route fixture")).toBeInTheDocument();
});

test("keeps detail public but skips private requests for signed-in employers", () => {
  renderDetail({ id: 11, role: 2 });
  expect(screen.getByRole("heading", { name: job.title })).toBeInTheDocument();
  expect(screen.getByText(/vai trò người tìm việc để lưu hoặc ứng tuyển/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Ứng tuyển" })).not.toBeInTheDocument();
  expect(useGetJobApplyQuery).toHaveBeenCalledWith(undefined, { skip: true });
  expect(useGetJobsavingQuery).toHaveBeenCalledWith(undefined, { skip: true });
  expect(useGetAI_scoreQuery).toHaveBeenCalledWith({ job_id: "42" }, { skip: true });
  expect(useGetAI_AnalyzeQuery).toHaveBeenCalledWith({ job_id: "42" }, expect.objectContaining({ skip: true }));
});

test("distinguishes stale detail data, loading and a retriable failure", () => {
  const refetch = jest.fn();
  useGetJobDetailQuery.mockReturnValue({ data: job, isFetching: true, refetch });
  const tree = detailRoute();
  const { rerender } = render(tree);
  expect(screen.getByRole("status")).toHaveTextContent("Đang tải chi tiết việc làm...");
  expect(screen.queryByRole("heading", { name: job.title })).not.toBeInTheDocument();

  useGetJobDetailQuery.mockReturnValue({ data: job, isError: true, error: { status: 503 }, refetch });
  rerender(detailRoute());
  expect(screen.getByRole("alert")).toHaveTextContent("Không thể tải chi tiết việc làm.");
  fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
  expect(refetch).toHaveBeenCalledTimes(1);
});

test("shows separate related-job loading and error states", () => {
  useGetRelatedJobsQuery.mockReturnValue({ isLoading: true });
  const { rerender } = renderDetail();
  expect(screen.getByRole("status")).toHaveTextContent("Đang tải công việc tương tự...");
  expect(screen.queryByText(/không tìm thấy công việc tương tự/)).not.toBeInTheDocument();

  const refetch = jest.fn();
  useGetRelatedJobsQuery.mockReturnValue({ isError: true, refetch });
  rerender(detailRoute());
  expect(screen.getByRole("alert")).toHaveTextContent("Không thể tải công việc tương tự.");
  fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
  expect(refetch).toHaveBeenCalledTimes(1);
});
