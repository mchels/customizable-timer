export interface NavigationState {
  currentPage: string;
}

export class NavigationManager {
  private navLinks: NodeListOf<HTMLAnchorElement>;
  private state: NavigationState;

  constructor() {
    this.navLinks = document.querySelectorAll(".nav-link");
    this.state = {
      currentPage: this.getCurrentPageFromUrl(),
    };

    this.init();
  }

  private init(): void {
    this.updateActiveNavigation();
    this.addNavigationListeners();
  }

  private getCurrentPageFromUrl(): string {
    const path = window.location.pathname;
    const filename = path.split("/").pop() || "index.html";
    return filename === "" ? "index.html" : filename;
  }

  private updateActiveNavigation(): void {
    this.navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === this.state.currentPage) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  private addNavigationListeners(): void {
    this.navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        this.handleNavigation(event, link);
      });
    });
  }

  private handleNavigation(event: Event, link: HTMLAnchorElement): void {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#")) {
      return;
    }

    event.preventDefault();
    this.navigateToPage(href);
  }

  private navigateToPage(href: string): void {
    if (href === this.state.currentPage) {
      return;
    }

    this.addPageTransition();

    setTimeout(() => {
      window.location.href = href;
    }, 150);
  }

  private addPageTransition(): void {
    document.body.style.opacity = "0.7";
    document.body.style.transition = "opacity 0.15s ease-out";
  }

  public updatePage(): void {
    this.state.currentPage = this.getCurrentPageFromUrl();
    this.updateActiveNavigation();
  }
}

export function initNavigation(): NavigationManager {
  return new NavigationManager();
}
