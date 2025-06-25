import { $themeBreakpoints } from '@themeConfig';

export default {
    namespaced: true,
    state: {
        windowWidth: 0,
        windowHeight: 0,
        shallShowOverlay: false,
        third: [8, 9, 10],
        //切换系统语言
        systemLanguage: {},
        isVerticalMenuCollapsed: false,
        isMouseHovered: false
    },
    getters: {
        currentBreakPoint: (state) => {
            const { windowWidth } = state;
            if (windowWidth >= $themeBreakpoints.xl) return 'xl';
            if (windowWidth >= $themeBreakpoints.lg) return 'lg';
            if (windowWidth >= $themeBreakpoints.md) return 'md';
            if (windowWidth >= $themeBreakpoints.sm) return 'sm';
            return 'xs';
        }
    },
    mutations: {
        UPDATE_WINDOW_WIDTH(state, val) {
            state.windowWidth = val;
        },
        UPDATE_WINDOW_HEIGHT(state, val) {
            state.windowHeight = val;
        },
        TOGGLE_OVERLAY(state, val) {
            state.shallShowOverlay = val !== undefined ? val : !state.shallShowOverlay;
        },
        SYSTEM_LANGUAGE(state, val) {
            state.systemLanguage = val;
        },
        TOGGLE_VERTICAL_MENU_COLLAPSED(state, val) {
            state.isVerticalMenuCollapsed = val;
        },
        TOGGLE_MOUSE_HOVERED(state, val) {
            state.isMouseHovered = val;
        }
    },
    actions: {}
};
