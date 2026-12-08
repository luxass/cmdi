import type { RenderResult } from "@testing-library/react";
import { render } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import userEvent from "@testing-library/user-event";

export * from "@testing-library/react";

export function renderWithUser(
  ui: Parameters<typeof render>[0],
): RenderResult & { user: UserEvent } {
  return {
    user: userEvent.setup(),
    ...render(ui),
  };
}
