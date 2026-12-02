import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("App", () => {
  it("アプリ名の見出しを表示する", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "app-template" })).toBeInTheDocument();
  });

  it("ボタンを押すと回数が増える", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "押した回数：0" }));
    expect(screen.getByRole("button", { name: "押した回数：1" })).toBeInTheDocument();
  });
});
