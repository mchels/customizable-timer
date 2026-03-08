import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  NavigationManager,
  NavigationState,
  initNavigation,
} from "../../output/js/navigation";

// Mock DOM elements
const mockNavLink = {
  getAttribute: vi.fn(),
  classList: {
    add: vi.fn(),
    remove: vi.fn(),
  },
  addEventListener: vi.fn(),
} as unknown as HTMLAnchorElement;

describe("NavigationManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock document.querySelectorAll
    vi.stubGlobal("document", {
      querySelectorAll: vi.fn(() => [mockNavLink]),
      body: {
        style: {},
      },
    });

    // Mock window.location
    vi.stubGlobal("window", {
      location: {
        pathname: "/index.html",
        href: "",
      },
    });
  });

  it("should determine current page from URL correctly", () => {
    const navManager = new NavigationManager();
    expect(document.querySelectorAll).toHaveBeenCalledWith(".nav-link");
  });

  it("should update active navigation state based on current page", () => {
    mockNavLink.getAttribute = vi.fn().mockReturnValue("index.html");
    new NavigationManager();
    expect(mockNavLink.classList.add).toHaveBeenCalledWith("active");
  });

  it("should initialize navigation manager through factory function", () => {
    const manager = initNavigation();
    expect(manager).toBeInstanceOf(NavigationManager);
  });
});
