import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGetJobSearchQuery } from "../../../redux_toolkit/guestApi";
import {
  useAddJobSavingMutation,
  useDeleteJobSavingMutation,
  useGetJobsavingQuery,
} from "../../../redux_toolkit/jobseekerApi.js";
import JobListing from "./index.js";

jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

jest.mock("date-fns", () => ({ formatDistanceToNow: () => "một ngày trước" }));
jest.mock("date-fns/locale", () => ({ vi: {} }));
jest.mock("../../_component/ui/LoginModal.js", () => () => null);
jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), info: jest.fn(), success: jest.fn(), warning: jest.fn() },
}));

jest.mock("../../../redux_toolkit/guestApi", () => ({
  useGetJobSearchQuery: jest.fn(),
}));

jest.mock("../../../redux_toolkit/jobseekerApi.js", () => ({
  useAddJobSavingMutation: jest.fn(),
  useDeleteJobSavingMutation: jest.fn(),
  useGetJobsavingQuery: jest.fn(),
}));

jest.mock("../../../redux_toolkit/CategoryApi", () => ({
  useGetCitiesQuery: () => ({ data: [{ city_id: 1, city_name: "Hà Nội" }] }),
  useGetIndustriesQuery: () => ({}),
  useGetJobFunctionQuery: () => ({}),
  useGetLevelsQuery: () => ({}),
  useGetTagsQuery: () => ({ data: [{ tag_id: 2, tags_content: "React" }] }),
}));

const jobs = [
  { job_id: 14, title: "Việc đã lưu", date_post: "2026-11-01" },
  { job_id: 15, title: "Việc mới", date_post: "2026-11-01" },
];
const addSavedJob = jest.fn();
const deleteSavedJob = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  useSelector.mockImplementation((select) => select({ auth: { user: null } }));
  useGetJobSearchQuery.mockReturnValue({
    data: { jobs, totalWorksPages: 5, total_count: 45 },
  });
  useGetJobsavingQuery.mockReturnValue({});
  addSavedJob.mockResolvedValue({ data: { success: true } });
  deleteSavedJob.mockResolvedValue({ data: { success: true } });
  useAddJobSavingMutation.mockReturnValue([addSavedJob]);
  useDeleteJobSavingMutation.mockReturnValue([deleteSavedJob]);
});

function SearchFixture() {
  const navigate = useNavigate();
  return (
    <>
      <Link to="/post?title=Analyst&skill_id=2">URL filter fixture</Link>
      <Link to="/post">Clear URL fixture</Link>
      <button type="button" onClick={() => navigate(-1)}>Back fixture</button>
      <JobListing />
    </>
  );
}

function searchRoutes(path = "/post") {
  return (
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/post" element={<SearchFixture />} />
        <Route path="/post-detail/:id" element={<h1>Chi tiết việc làm</h1>} />
        <Route path="/" element={<h1>Trang chủ</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

function renderSearch(path) {
  return render(searchRoutes(path));
}

test("renders loading without a jobs response, then shows the empty state", () => {
  useGetJobSearchQuery.mockReturnValue({ isLoading: true });
  const { rerender } = renderSearch();
  expect(screen.getByRole("status")).toHaveTextContent("Đang tải danh sách việc làm...");

  useGetJobSearchQuery.mockReturnValue({
    data: { jobs: [], totalWorksPages: 0, total_count: 0 },
  });
  rerender(searchRoutes());
  expect(screen.getByRole("heading", { name: "Không tìm thấy kết quả nào" })).toBeInTheDocument();
});

test("seeds URL filters and applies draft edits from page one", () => {
  renderSearch("/post?title=Engineer&skill_id=2");
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({
    active_page: 1, paging_size: 10, title: "Engineer", skills: [2],
  }));
  const title = screen.getByRole("textbox", { name: "Tìm kiếm theo chức danh" });
  expect(title).toHaveValue("Engineer");
  expect(screen.getByText("React")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Tiếp" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({ active_page: 2 }));

  fireEvent.change(title, { target: { value: "Developer" } });
  fireEvent.click(screen.getByLabelText("Toàn thời gian"));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({
    active_page: 2, title: "Engineer", working_type: "",
  }));

  fireEvent.click(screen.getByRole("button", { name: "Áp dụng bộ lọc" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({
    active_page: 1, title: "Developer", working_type: "full-time", skills: [2],
  }));
});

test("applies sorting immediately and preserves it when changing page", () => {
  renderSearch();
  const sort = screen.getByRole("combobox", { name: "Sắp xếp việc làm" });
  fireEvent.change(sort, { target: { value: "salary_max" } });
  fireEvent.click(screen.getByRole("button", { name: "5" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({
    active_page: 5, sort_by: "salary_max",
  }));
  fireEvent.click(screen.getByRole("button", { name: "Tiếp" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({ active_page: 5 }));
  fireEvent.click(screen.getByRole("button", { name: "Trước" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({
    active_page: 4, sort_by: "salary_max",
  }));
});

test("renders results with links to the existing job detail route", async () => {
  renderSearch();
  fireEvent.click(screen.getByRole("link", { name: "Việc mới" }));
  expect(await screen.findByRole("heading", { name: "Chi tiết việc làm" })).toBeInTheDocument();
});

test("uses saved job data and the existing save and remove payloads", () => {
  const user = { id: 4, role: 3 };
  useSelector.mockImplementation((select) => select({ auth: { user } }));
  useGetJobsavingQuery.mockReturnValue({ data: [{ job_id: 14 }] });
  renderSearch();

  expect(useGetJobsavingQuery).toHaveBeenCalledWith(undefined, { skip: false });
  fireEvent.click(screen.getByRole("button", { name: "Lưu việc làm", pressed: true }));
  fireEvent.click(screen.getByRole("button", { name: "Lưu việc làm", pressed: false }));
  expect(deleteSavedJob).toHaveBeenCalledWith({ job_id: 14 });
  expect(addSavedJob).toHaveBeenCalledWith({ job_id: 15 });
});


test("redirects an employer away from the jobseeker job search route", async () => {
  const user = { id: 5, role: 2 };
  useSelector.mockImplementation((select) => select({ auth: { user } }));
  renderSearch();
  expect(await screen.findByRole("heading", { name: "Trang chủ" })).toBeInTheDocument();
  expect(useGetJobsavingQuery).toHaveBeenCalledWith(undefined, { skip: true });
});

test("keeps unrelated drafts and synchronizes title and skill on in-route navigation", () => {
  renderSearch();
  const title = screen.getByRole("textbox", { name: "Tìm kiếm theo chức danh" });
  fireEvent.change(title, { target: { value: "Unapplied title" } });
  const location = screen.getByLabelText("Tìm kiếm theo địa điểm làm việc");
  fireEvent.change(location, { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "Tiếp" }));
  expect(title).toHaveValue("Unapplied title");

  fireEvent.click(screen.getByRole("link", { name: "URL filter fixture" }));
  expect(title).toHaveValue("Analyst");
  expect(location).toHaveValue("1");
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({
    active_page: 1, title: "Analyst", skills: [2], work_location: "",
  }));

  fireEvent.click(screen.getByRole("link", { name: "Clear URL fixture" }));
  expect(title).toHaveValue("");
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({ title: "", skills: [] }));

  fireEvent.click(screen.getByRole("button", { name: "Back fixture" }));
  expect(title).toHaveValue("Analyst");
  expect(screen.getByRole("button", { name: "Xóa kỹ năng React" })).toBeInTheDocument();
});

test("supports named skill controls, a salary range and accessible pagination", () => {
  renderSearch();
  const skills = screen.getByRole("textbox", { name: "Kỹ năng công việc" });
  fireEvent.change(skills, { target: { value: "React" } });
  fireEvent.click(screen.getByRole("button", { name: "React" }));
  fireEvent.click(screen.getByRole("button", { name: "Xóa kỹ năng React" }));
  expect(screen.queryByRole("button", { name: "Xóa kỹ năng React" })).not.toBeInTheDocument();
  expect(screen.getByRole("slider", { name: "Mức lương mong muốn" })).toHaveAttribute("aria-valuetext", "5.0 triệu VNĐ");
  expect(screen.getByRole("button", { name: "Trước" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
});

test("reports search errors and retries the current request", () => {
  const refetch = jest.fn();
  useGetJobSearchQuery.mockReturnValue({ isError: true, refetch });
  renderSearch();
  expect(screen.getByRole("alert")).toHaveTextContent("Không thể tải danh sách việc làm.");
  fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
  expect(refetch).toHaveBeenCalledTimes(1);
  expect(useGetJobsavingQuery).toHaveBeenCalledWith(undefined, { skip: true });
});

test("applies the supported first and last experience categories", () => {
  renderSearch();
  const experience = screen.getByRole("combobox", {
    name: "Tìm kiếm mức độ yêu cầu kinh nghiệm",
  });
  const begin = screen.getByRole("option", { name: "Dưới 1 năm" });
  const end = screen.getByRole("option", { name: "Trên 10 năm" });
  expect(begin).toHaveValue("1");
  expect(end).toHaveValue("5");

  fireEvent.change(experience, { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "Áp dụng bộ lọc" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({ require_experience: "1" }));

  fireEvent.change(experience, { target: { value: "5" } });
  fireEvent.click(screen.getByRole("button", { name: "Áp dụng bộ lọc" }));
  expect(useGetJobSearchQuery).toHaveBeenLastCalledWith(expect.objectContaining({ require_experience: "5" }));
});

test("keeps bookmark focus when the current results refresh", () => {
  const data = { jobs, totalWorksPages: 5, total_count: 45 };
  useGetJobSearchQuery.mockReturnValue({ data, currentData: data });
  const { rerender } = renderSearch();

  const [bookmark] = screen.getAllByRole("button", { name: "Lưu việc làm" });
  bookmark.focus();

  useGetJobSearchQuery.mockReturnValue({ data, currentData: data, isFetching: true });
  rerender(searchRoutes());
  expect(bookmark).toHaveFocus();
  expect(bookmark).toHaveAttribute("data-bs-target", "#job-search-login");
});
