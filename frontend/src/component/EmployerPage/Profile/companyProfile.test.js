import { toast } from "react-toastify";
import { act } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import {
  useAddCompanyInforMutation,
  useDeleteCompanyInforMutation,
  useGetCompanyInforQuery,
  useUpdateCompanyInforMutation,
} from "../../../redux_toolkit/employerApi.js";
import CompanyProfile from "./companyProfile.js";

jest.mock("../../../redux_toolkit/CategoryApi.js", () => ({
  useGetIndustriesQuery: () => ({ data: [{ industry_id: 4, industry_name: "Công nghệ" }] }),
  useGetScalesQuery: () => ({}),
  useGetCitiesQuery: () => ({ data: [{ city_id: 1, city_name: "Hà Nội" }] }),
  useGetBenefitsQuery: () => ({
    data: [
      { benefit_id: 2, benefit_name: "Bảo hiểm" },
      { benefit_id: 3, benefit_name: "Đào tạo" },
    ],
  }),
}));

jest.mock("../../../redux_toolkit/employerApi.js", () => ({
  useAddCompanyInforMutation: jest.fn(),
  useDeleteCompanyInforMutation: jest.fn(),
  useGetCompanyInforQuery: jest.fn(),
  useUpdateCompanyInforMutation: jest.fn(),
}));

jest.mock("../../../component/_component/ui/employer/CompanyBackground.js", () => () => null);
jest.mock("react-toastify", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const company = {
  company_id: 6,
  company_name: "Công ty Mẫu",
  phone_number: "0900123456",
  industry_id: 4,
  describle: "Giới thiệu",
  company_location: [{ location_id: 7, address: "Địa chỉ gốc", city_id: 1, city_name: "Hà Nội" }],
  company_benefits: [{ benefit_id: 2, benefit_name: "Bảo hiểm", benefit_value: "Hằng năm" }],
};
const refetch = jest.fn();
const addCompanyInfo = jest.fn();
const updateCompanyInfo = jest.fn();
const deleteCompanyInfo = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  useGetCompanyInforQuery.mockReturnValue({ data: company, refetch });
  const success = () => ({ unwrap: async () => ({ success: true }) });
  addCompanyInfo.mockImplementation(success);
  updateCompanyInfo.mockImplementation(success);
  deleteCompanyInfo.mockImplementation(success);
  useAddCompanyInforMutation.mockReturnValue([addCompanyInfo, {}]);
  useUpdateCompanyInforMutation.mockReturnValue([updateCompanyInfo, {}]);
  useDeleteCompanyInforMutation.mockReturnValue([deleteCompanyInfo, {}]);
});

test("shows only the loading state while loading company data", () => {
  useGetCompanyInforQuery.mockReturnValue({ isLoading: true });
  render(<CompanyProfile />);

  expect(screen.getByRole("status")).toHaveTextContent("Đang tải...");
  expect(screen.queryByRole("heading", { name: "Thông tin công ty" })).not.toBeInTheDocument();
});

test("populates the basic fields and saves the existing Basic payload", async () => {
  render(<CompanyProfile />);
  const phone = screen.getByLabelText("Điện thoại");
  expect(phone).toHaveValue("0900123456");
  expect(phone).toBeDisabled();
  const name = screen.getByDisplayValue("Công ty Mẫu");
  fireEvent.change(name, { target: { value: "Công ty mới" } });

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật thông tin công ty" }));
  });

  expect(updateCompanyInfo).toHaveBeenCalledWith({
    type: "Basic",
    data: { company_name: "Công ty mới", scale_id: "", industry_id: 4, describle: "Giới thiệu" },
  });
  expect(refetch).toHaveBeenCalledTimes(1);
});

test("cancels a location edit and sends only the new location fields when adding", async () => {
  render(<CompanyProfile />);
  const locationRow = screen.getByText("Địa chỉ gốc").closest(".list-group-item");
  fireEvent.click(within(locationRow).getByRole("button", { name: "Sửa" }));
  fireEvent.change(screen.getByPlaceholderText("Nhập địa chỉ chi tiết"), { target: { value: "Bỏ thay đổi" } });
  fireEvent.click(within(locationRow).getByRole("button", { name: "Hủy" }));

  expect(screen.queryByRole("heading", { name: "Sửa địa chỉ" })).not.toBeInTheDocument();
  expect(updateCompanyInfo).not.toHaveBeenCalled();

  const newLocation = screen.getByRole("heading", { name: "Thêm địa chỉ mới" }).closest(".card");
  const address = within(newLocation).getByRole("textbox");
  fireEvent.change(address, { target: { value: "Địa chỉ mới" } });
  fireEvent.change(within(newLocation).getByRole("combobox"), { target: { value: "1" } });
  await act(async () => {
    fireEvent.click(within(newLocation).getByRole("button", { name: "Thêm địa chỉ" }));
  });

  expect(addCompanyInfo).toHaveBeenCalledWith({
    type: "company_location",
    data: { address: "Địa chỉ mới", city_id: "1" },
  });
  expect(address).toHaveValue("");
  expect(refetch).toHaveBeenCalledTimes(1);
});

test("excludes existing benefits from the add menu and saves a benefit edit", async () => {
  render(<CompanyProfile />);
  const addBenefit = screen.getByRole("heading", { name: "Thêm phúc lợi mới" }).closest(".card");
  expect(within(addBenefit).queryByRole("option", { name: "Bảo hiểm" })).not.toBeInTheDocument();
  expect(within(addBenefit).getByRole("option", { name: "Đào tạo" })).toBeInTheDocument();

  const existingBenefit = screen.getByRole("heading", { name: "Bảo hiểm" }).closest(".card");
  fireEvent.click(within(existingBenefit).getByRole("button", { name: "Sửa" }));
  fireEvent.change(screen.getByPlaceholderText("Mô tả chi tiết"), { target: { value: "Hằng tháng" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
  });

  expect(updateCompanyInfo).toHaveBeenCalledWith({
    type: "company_benefit",
    data: { benefit_id: 2, benefit_value: "Hằng tháng" },
  });
  expect(screen.queryByRole("heading", { name: "Sửa phúc lợi" })).not.toBeInTheDocument();
  expect(refetch).toHaveBeenCalledTimes(1);
});


test("allows a benefit add to be retried after a rejected mutation", async () => {
  addCompanyInfo.mockReturnValueOnce({ unwrap: async () => { throw new Error("Fixture unavailable"); } });
  render(<CompanyProfile />);
  const addBenefit = screen.getByRole("heading", { name: "Thêm phúc lợi mới" }).closest(".card");
  fireEvent.change(within(addBenefit).getByRole("combobox"), { target: { value: "3" } });
  fireEvent.change(within(addBenefit).getByRole("textbox"), { target: { value: "Đào tạo nội bộ" } });
  const submit = within(addBenefit).getByRole("button", { name: "Thêm phúc lợi" });
  fireEvent.click(submit);
  expect(submit).toBeDisabled();

  await waitFor(() => expect(submit).toBeEnabled());
  expect(toast.error).toHaveBeenCalledWith("Thêm phúc lợi thất bại");
  expect(within(addBenefit).getByRole("textbox")).toHaveValue("Đào tạo nội bộ");
  fireEvent.click(submit);
  await waitFor(() => expect(refetch).toHaveBeenCalledTimes(1));
});

test("keeps benefit deletion available after cancellation and rejection", async () => {
  const confirm = jest.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
  deleteCompanyInfo.mockReturnValueOnce({ unwrap: async () => { throw new Error("Fixture unavailable"); } });
  try {
    render(<CompanyProfile />);
    const benefit = screen.getByRole("heading", { name: "Bảo hiểm" }).closest(".card");
    const remove = within(benefit).getByRole("button", { name: "Xóa" });
    fireEvent.click(remove);
    expect(deleteCompanyInfo).not.toHaveBeenCalled();
    expect(remove).toBeEnabled();

    fireEvent.click(remove);
    expect(deleteCompanyInfo).toHaveBeenCalledWith({ id: 2, type: "company_benefit" });
    expect(remove).toBeDisabled();
    await waitFor(() => expect(remove).toBeEnabled());
    expect(toast.error).toHaveBeenCalledWith("Xóa phúc lợi thất bại");
  } finally {
    confirm.mockRestore();
  }
});
