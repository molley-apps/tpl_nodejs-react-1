import { create } from 'zustand';

/** From this width up the sidebar sits beside the page; below it the sidebar opens over the page (MUI's `md`). */
export const SIDEBAR_DOCKED_QUERY = '(min-width:900px)';

interface LayoutState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  // Open where it docks beside the page; closed on a phone or tablet, where it would cover the page.
  sidebarOpen: typeof window !== 'undefined' && window.matchMedia(SIDEBAR_DOCKED_QUERY).matches,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
}));
