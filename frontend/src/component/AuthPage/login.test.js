import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, within } from "@testing-library/react";
import axios from "axios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import authReducer from "../../redux_toolkit/AuthSlice";
import LoginModal from "../_component/ui/LoginModal";
import Login from "./login";

jest.mock("axios", () => ({ post: jest.fn() }));

const credentials = { username: "synthetic-user", password: "synthetic-password" };

function renderLogin(ui) {
  const store = configureStore({ reducer: { auth: authReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/login"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        {ui}
      </MemoryRouter>
    </Provider>
  );
}

beforeEach(() => axios.post.mockReset());

test("login reports a failed request inline and supports a keyboard retry", async () => {
  axios.post
    .mockRejectedValueOnce({ response: { data: { message: "Mật khẩu không chính xác." } } })
    .mockResolvedValueOnce({ data: { success: true, data: { user: { id: 31, role: 3 } } } });

  renderLogin(
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<h1>Trang chủ</h1>} />
    </Routes>
  );

  const username = screen.getByLabelText("Tên đăng nhập");
  const password = screen.getByLabelText("Mật khẩu");
  const submit = screen.getByRole("button", { name: "Đăng nhập" });
  fireEvent.change(username, { target: { value: "bad" } });
  fireEvent.blur(username);
  fireEvent.change(password, { target: { value: credentials.password } });
  expect(username).toHaveAccessibleDescription("Tên đăng nhập phải từ 5-30 ký tự");
  expect(submit).toBeDisabled();

  fireEvent.change(username, { target: { value: credentials.username } });
  expect(submit).toBeEnabled();
  fireEvent.submit(submit.form);
  expect(await screen.findByRole("alert")).toHaveTextContent("Mật khẩu không chính xác.");

  fireEvent.submit(submit.form);
  expect(await screen.findByRole("heading", { name: "Trang chủ" })).toBeInTheDocument();
  expect(axios.post).toHaveBeenLastCalledWith(
    expect.stringContaining("/api/auth/login"), { params: credentials }, { withCredentials: true }
  );
});

test("two login dialogs have independent labels and their submits do not dismiss the dialog", () => {
  const { container } = renderLogin(
    <>
      <LoginModal id="first-access" />
      <LoginModal id="second-access" title="Đăng nhập để tiếp tục" />
    </>
  );
  const first = container.querySelector("#first-access");
  const second = container.querySelector("#second-access");

  expect(first.getAttribute("aria-labelledby")).not.toBe(second.getAttribute("aria-labelledby"));
  expect(within(first).getByLabelText("Tên đăng nhập").id).not.toBe(within(second).getByLabelText("Tên đăng nhập").id);
  expect(within(second).getByText("Đăng nhập để tiếp tục")).toHaveAttribute("id", second.getAttribute("aria-labelledby"));
  expect(within(second).getByText("Đăng nhập")).not.toHaveAttribute("data-bs-dismiss");
});
