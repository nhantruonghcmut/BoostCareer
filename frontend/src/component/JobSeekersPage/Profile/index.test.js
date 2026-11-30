import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min.js";
import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, queryHelpers, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "react-toastify";
import JobSeekerProfile from ".";
import {
  useGetItemProfileQuery,
  useUpdateItemProfileMutation,
  useUpdateProfileImageMutation,
} from "../../../redux_toolkit/jobseekerApi.js";

jest.mock("../../../redux_toolkit/CategoryApi.js", () => ({
  useGetCitiesQuery: () => ({ data: [{ city_id: 1, city_name: "Hà Nội" }] }),
  useGetLevelsQuery: () => ({ data: [{ level_id: 1, level_name: "Nhân viên" }] }),
  useGetJobFunctionQuery: () => ({ data: [{ job_function_id: 2, job_function_name: "Kỹ thuật" }] }),
  useGetNationsQuery: () => ({ data: [{ nation_id: 84, nation_name: "Việt Nam" }] }),
}));

jest.mock("../../../redux_toolkit/jobseekerApi.js", () => ({
  useGetItemProfileQuery: jest.fn(),
  useUpdateItemProfileMutation: jest.fn(),
  useUpdateProfileImageMutation: jest.fn(),
}));

jest.mock("bootstrap/dist/js/bootstrap.bundle.min.js", () => ({
  Modal: { getInstance: jest.fn() },
}));

jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const profile = {
  full_name: "Nguyễn Văn An",
  title: "Kỹ sư phần mềm",
  year_exp: 3,
  level_id: 1,
  job_function_id: 2,
  nationality_id: 84,
  gender: "male",
  marital_status: "Độc thân",
  address: "Hà Nội",
  birthday: "1998-04-05T00:00:00.000Z",
  phone_number: "0900000000",
  email: "fixture@example.test",
  city_id: 1,
  salary_expect: 6000000,
  status_: 1,
};

const refetch = jest.fn();
const updateItem = jest.fn();
const updateImage = jest.fn();
const hideDialog = jest.fn();

function renderProfile() {
  const auth = { isLogin: true, user: { id: 42 } };
  const store = configureStore({ reducer: { auth: () => auth } });
  return render(
    <Provider store={store}>
      <MemoryRouter
        initialEntries={["/jobseeker/profile"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/jobseeker/profile" element={<JobSeekerProfile />}>
            <Route index element={<p>Built-in CV fixture</p>} />
            <Route path="upload" element={<p>Attached CV fixture</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

const getDialog = (id) => queryHelpers.queryByAttribute("id", document.body, id);
const updateButton = (id) => within(getDialog(id)).getByText("Cập nhật", { selector: "button" });

beforeEach(() => {
  jest.clearAllMocks();
  Modal.getInstance.mockReturnValue({ hide: hideDialog });
  useGetItemProfileQuery.mockImplementation(({ type }) => (
    type === "Basic" ? { data: profile, refetch } : { data: [] }
  ));
  updateItem.mockReturnValue({ unwrap: async () => ({}) });
  updateImage.mockReturnValue({ unwrap: async () => ({}) });
  useUpdateItemProfileMutation.mockReturnValue([updateItem, { isLoading: false }]);
  useUpdateProfileImageMutation.mockReturnValue([updateImage, { isLoading: false }]);
});

test("keeps the dialog targets and switches between CV routes", () => {
  renderProfile();

  for (const id of ["updateImage", "updateProfile", "expectedJob"]) {
    const trigger = queryHelpers.queryByAttribute("data-bs-target", document.body, `#${id}`);
    expect(trigger).toHaveAttribute("data-bs-toggle", "modal");

    const dialog = getDialog(id);
    expect(dialog).toHaveClass("modal", "fade");
    expect(dialog).toHaveAttribute("aria-labelledby", `${id}-title`);
    expect(queryHelpers.queryByAttribute("id", dialog, `${id}-title`)).toHaveClass("modal-title");
    expect(within(dialog).getByText("Hủy", { selector: "button" })).toHaveAttribute("data-bs-dismiss", "modal");
    expect(updateButton(id)).not.toHaveAttribute("data-bs-dismiss");
  }

  expect(screen.getByRole("button", { name: "Cập nhật ảnh đại diện" })).toHaveAttribute("data-bs-target", "#updateImage");
  const basicFields = within(getDialog("updateProfile"));
  expect(basicFields.getByLabelText("Cấp bậc hiện tại")).toHaveValue("1");
  expect(basicFields.getByLabelText("Giới tính")).toHaveValue("male");
  expect(basicFields.getByLabelText("Ngành nghề hiện tại")).toHaveValue("2");
  expect(basicFields.getByLabelText("Quốc tịch")).toHaveValue("84");
  expect(basicFields.getByLabelText("Tình trạng hôn nhân")).toHaveValue("Độc thân");

  const builtIn = screen.getByRole("link", { name: "Hồ sơ với Boost Career" });
  const attached = screen.getByRole("link", { name: "Hồ sơ đính kèm" });
  expect(builtIn).toHaveAttribute("aria-current", "page");
  expect(screen.getByText("Built-in CV fixture")).toBeInTheDocument();
  fireEvent.click(attached);
  expect(attached).toHaveAttribute("aria-current", "page");
  expect(builtIn).not.toHaveAttribute("aria-current");
  expect(screen.getByText("Attached CV fixture")).toBeInTheDocument();
});

test("prefills and validates basic profile fields before updating", async () => {
  renderProfile();

  const dialog = within(getDialog("updateProfile"));
  const name = dialog.getByLabelText("Họ và tên");
  expect(name).toHaveValue(profile.full_name);
  expect(dialog.getByLabelText("Ngày sinh")).toHaveValue("1998-04-05");
  expect(dialog.getByLabelText("Email")).toBeDisabled();

  fireEvent.change(name, { target: { value: "An" } });
  fireEvent.blur(name);
  expect(dialog.getByText("Họ và tên phải từ 5-30 ký tự")).toBeInTheDocument();
  expect(updateButton("updateProfile")).toBeDisabled();

  fireEvent.change(name, { target: { value: "Nguyễn Văn Bình" } });
  fireEvent.blur(name);
  fireEvent.click(updateButton("updateProfile"));

  expect(updateItem).toHaveBeenCalledWith({
    type: "Basic",
    data: {
      full_name: "Nguyễn Văn Bình",
      title: profile.title,
      year_exp: profile.year_exp,
      level_id: profile.level_id,
      address: profile.address,
      birthday: "1998-04-05",
      gender: profile.gender,
      marital_status: profile.marital_status,
      nationality_id: profile.nationality_id,
      job_function_id: profile.job_function_id,
    },
  });
  await waitFor(() => expect(refetch).toHaveBeenCalledTimes(1));
  expect(toast.success).toHaveBeenCalledWith("Cập nhật thông tin thành công!");
  await waitFor(() => expect(hideDialog).toHaveBeenCalledTimes(1));
  expect(Modal.getInstance).toHaveBeenCalledWith(getDialog("updateProfile"));
});

test("keeps the expected-job draft on cancellation and reports failed saves", async () => {
  updateItem.mockReturnValue({ unwrap: async () => { throw new Error("Synthetic failure"); } });
  renderProfile();

  const dialog = within(getDialog("expectedJob"));
  const salary = dialog.getByLabelText("Mức lương mong muốn (VNĐ)");
  fireEvent.change(salary, { target: { value: "8000000" } });
  fireEvent.click(dialog.getByText("Hủy", { selector: "button" }));
  expect(updateItem).not.toHaveBeenCalled();
  expect(salary).toHaveValue(8000000);

  fireEvent.click(updateButton("expectedJob"));
  expect(updateItem).toHaveBeenCalledWith({
    type: "Basic",
    data: { city_id: profile.city_id, salary_expect: "8000000" },
  });
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Cập nhật công việc mong muốn thất bại!"));
  expect(refetch).not.toHaveBeenCalled();
  expect(hideDialog).not.toHaveBeenCalled();
});

test("requires a selected avatar and passes the file to the existing mutation", async () => {
  renderProfile();

  fireEvent.click(updateButton("updateImage"));
  expect(updateImage).not.toHaveBeenCalled();
  expect(toast.error).toHaveBeenCalledWith("Vui lòng chọn ảnh!");

  const image = new File(["fixture"], "avatar.png", { type: "image/png" });
  fireEvent.change(within(getDialog("updateImage")).getByLabelText("Chọn ảnh từ máy tính của bạn"), {
    target: { files: [image] },
  });
  fireEvent.click(updateButton("updateImage"));
  expect(updateImage).toHaveBeenCalledWith({ image });
  await waitFor(() => expect(refetch).toHaveBeenCalledTimes(1));
});

test("renders loading and allows the basic profile query to be retried on error", () => {
  useGetItemProfileQuery.mockImplementation(({ type }) => (
    type === "Basic" ? { isLoading: true, refetch } : { data: [] }
  ));
  const { unmount } = renderProfile();
  expect(screen.getByRole("status")).toHaveTextContent("Loading...");
  unmount();

  useGetItemProfileQuery.mockImplementation(({ type }) => (
    type === "Basic" ? { error: { status: 503, data: { message: "Fixture unavailable" } }, refetch } : { data: [] }
  ));
  renderProfile();
  expect(screen.getByText(/503 Fixture unavailable/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
  expect(refetch).toHaveBeenCalledTimes(1);
});
