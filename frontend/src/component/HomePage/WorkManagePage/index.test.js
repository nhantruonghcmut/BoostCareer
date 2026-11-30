import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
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
  useGetBenefitsQuery: () => ({}),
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

function searchRoutes(path = "/post") {
  return (
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/post" element={<JobListing />} />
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
  expect(screen.getByRole("status")).toHaveTextContent("Loading...");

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
  const title = screen.getByPlaceholderText("Tên công việc bạn muốn tìm kiếm");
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
  const sort = screen.getByDisplayValue("Tin mới cập nhật");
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
  const user = { role: 3 };
  useSelector.mockImplementation((select) => select({ auth: { user } }));
  useGetJobsavingQuery.mockReturnValue({ data: [{ job_id: 14 }] });
  renderSearch();

  // Existing bookmark icons have no accessible role or label.
  /* eslint-disable testing-library/no-node-access */
  const saved = screen.getByRole("link", { name: "Việc đã lưu" }).closest(".job-card");
  const unsaved = screen.getByRole("link", { name: "Việc mới" }).closest(".job-card");
  fireEvent.click(saved.querySelector(".bi-bookmark-fill"));
  fireEvent.click(unsaved.querySelector(".bi-bookmark"));
  /* eslint-enable testing-library/no-node-access */
  expect(deleteSavedJob).toHaveBeenCalledWith({ job_id: 14 });
  expect(addSavedJob).toHaveBeenCalledWith({ job_id: 15 });
});


test("redirects an employer away from the jobseeker job search route", async () => {
  const user = { role: 2 };
  useSelector.mockImplementation((select) => select({ auth: { user } }));
  renderSearch();
  expect(await screen.findByRole("heading", { name: "Trang chủ" })).toBeInTheDocument();
});
