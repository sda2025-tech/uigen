import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationDisplay } from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

describe("ToolInvocationDisplay", () => {
  describe("str_replace_editor labels", () => {
    it("shows 'Creating <file>' for create command", () => {
      render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "create", path: "src/components/Button.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Creating Button.tsx")).toBeDefined();
    });

    it("shows 'Editing <file>' for str_replace command", () => {
      render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "str_replace", path: "src/App.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Editing App.tsx")).toBeDefined();
    });

    it("shows 'Editing <file>' for insert command", () => {
      render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "insert", path: "src/index.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Editing index.tsx")).toBeDefined();
    });

    it("shows 'Reading <file>' for view command", () => {
      render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "view", path: "src/utils.ts" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Reading utils.ts")).toBeDefined();
    });

    it("shows 'Updating <file>' for undo_edit command", () => {
      render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "undo_edit", path: "src/App.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Updating App.tsx")).toBeDefined();
    });

    it("extracts filename from nested path", () => {
      render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "create", path: "src/components/ui/Card.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Creating Card.tsx")).toBeDefined();
    });
  });

  describe("file_manager labels", () => {
    it("shows 'Deleting <file>' for delete command", () => {
      render(
        <ToolInvocationDisplay
          toolName="file_manager"
          args={{ command: "delete", path: "src/OldComponent.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Deleting OldComponent.tsx")).toBeDefined();
    });

    it("shows 'Renaming <file> to <newfile>' for rename command", () => {
      render(
        <ToolInvocationDisplay
          toolName="file_manager"
          args={{
            command: "rename",
            path: "src/Button.tsx",
            new_path: "src/components/Button.tsx",
          }}
          isDone={false}
        />
      );
      expect(screen.getByText("Renaming Button.tsx to Button.tsx")).toBeDefined();
    });
  });

  describe("unknown tool", () => {
    it("falls back to the tool name", () => {
      render(
        <ToolInvocationDisplay
          toolName="some_other_tool"
          args={{ command: "create", path: "file.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("some_other_tool")).toBeDefined();
    });
  });

  describe("isDone state", () => {
    it("shows a spinner when not done", () => {
      const { container } = render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "create", path: "App.tsx" }}
          isDone={false}
        />
      );
      expect(container.querySelector(".animate-spin")).not.toBeNull();
    });

    it("does not show a spinner when done", () => {
      const { container } = render(
        <ToolInvocationDisplay
          toolName="str_replace_editor"
          args={{ command: "create", path: "App.tsx" }}
          isDone={true}
        />
      );
      expect(container.querySelector(".animate-spin")).toBeNull();
    });
  });
});
