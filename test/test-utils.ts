import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

export * from "@testing-library/react";

export function renderWithUser(ui: Parameters<typeof render>[0]) {
  return {
    user: userEvent.setup(),
    ...render(ui),
  };
}
