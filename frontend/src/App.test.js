import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import App from "./App";
import authReducer from "./redux_toolkit/AuthSlice";

jest.mock("axios", () => ({}));
jest.mock("./utils/axiosInterceptor", () => jest.fn());

test.each(["/login", "/jobseeker/profile", "/employer/profile"])(
  "renders the login page for a signed-out visitor opening %s",
  async (path) => {
    window.history.replaceState(null, "", path);
    const store = configureStore({ reducer: { auth: authReducer } });

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(await screen.findByRole("heading", { name: "ĐĂNG NHẬP" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/login");
  }
);
