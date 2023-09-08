<template>
    <div id="app" class="h-100" :class="[skinClasses]">
        <component :is="layout">
            <router-view />
        </component>

        <scroll-to-top v-if="enableScrollToTop" />
        <Modal
            v-model="visible"
            :title="title"
            :content="content"
            size="md"
            modal-type="confirm"
            :confirm-text="confirmText"
            :cancel-text="cancelText"
            @cancel="cancelCallback"
            @confirm="confirmCallback"
        />
    </div>
</template>

<script>
import ScrollToTop from "@core/components/scroll-to-top/ScrollToTop.vue";

// This will be populated in `beforeCreate` hook
import { $themeColors, $themeBreakpoints, $themeConfig } from "@themeConfig";
import { provideToast } from "vue-toastification/composition";
import { watch } from "@vue/composition-api";
import useAppConfig from "@core/app-config/useAppConfig";

import { useWindowSize, useCssVar } from "@vueuse/core";

import store from "@/store";
import { getMerchantDetail, getManageUserVO } from "@/api/modules/merchant";
import { parseURLParams } from "./utils/URL";
import Modal from "./components/Modal/Modal.vue";

const LayoutVertical = () => import("@/layouts/vertical/LayoutVertical.vue");
const LayoutHorizontal = () =>
    import("@/layouts/horizontal/LayoutHorizontal.vue");
const LayoutFull = () => import("@/layouts/full/LayoutFull.vue");

export default {
    components: {
        // Layouts
        LayoutHorizontal,
        LayoutVertical,
        LayoutFull,
        Modal,
        ScrollToTop,
    },
    // ! We can move this computed: layout & contentLayoutType once we get to use Vue 3
    // Currently, router.currentRoute is not reactive and doesn't trigger any change
    computed: {
        layout() {
            if (this.$route.meta.layout === "full") return "layout-full";
            return `layout-${this.contentLayoutType}`;
        },
        contentLayoutType() {
            return this.$store.state.appConfig.layout.type;
        },
    },
    beforeCreate() {
        // Set colors in theme
        const colors = [
            "primary",
            "secondary",
            "success",
            "info",
            "warning",
            "danger",
            "light",
            "dark",
        ];

        // eslint-disable-next-line no-plusplus
        for (let i = 0, len = colors.length; i < len; i++) {
            $themeColors[colors[i]] = useCssVar(
                `--${colors[i]}`,
                document.documentElement
            ).value.trim();
        }

        // Set Theme Breakpoints
        const breakpoints = ["xs", "sm", "md", "lg", "xl"];

        // eslint-disable-next-line no-plusplus
        for (let i = 0, len = breakpoints.length; i < len; i++) {
            $themeBreakpoints[breakpoints[i]] = Number(
                useCssVar(
                    `--breakpoint-${breakpoints[i]}`,
                    document.documentElement
                ).value.slice(0, -2)
            );
        }

        // Set RTL
        const { isRTL } = $themeConfig.layout;
        document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");
    },
    created() {
        this.redirectPage();
    },
    mounted() {
        this.setBodyFontFamily();
        // 定义全局的确认弹窗
        this.$bus.$on(
            "confirmModal",
            ({
                visible,
                title,
                content,
                confirmCallback,
                cancelCallback,
                confirmText = "",
                cancelText,
            }) => {
                this.visible = visible;
                this.title = title;
                this.content = content;
                this.confirmText = confirmText || "";
                this.cancelText = cancelText || "";
                if (confirmCallback) {
                    this.confirmCallback = confirmCallback;
                }
                if (cancelCallback) {
                    this.cancelCallback = cancelCallback;
                }
            }
        );
    },
    beforeDestroy() {
        this.$bus.$off("confirmModal");
    },
    setup() {
        const { skin, skinClasses } = useAppConfig();
        const { enableScrollToTop } = $themeConfig.layout;

        // If skin is dark when initialized => Add class to body
        if (skin.value === "dark") document.body.classList.add("dark-layout");

        // Provide toast for Composition API usage
        // This for those apps/components which uses composition API
        // Demos will still use Options API for ease
        provideToast({
            hideProgressBar: true,
            closeOnClick: false,
            closeButton: false,
            icon: false,
            timeout: 3000,
            transition: "Vue-Toastification__fade",
        });

        // Set Window Width in store
        store.commit("app/UPDATE_WINDOW_WIDTH", window.innerWidth);
        const { width: windowWidth, height: windowHeight } = useWindowSize();
        watch(windowWidth, (val) => {
            store.commit("app/UPDATE_WINDOW_WIDTH", val);
        });
        watch(windowHeight, (val) => {
            store.commit("app/UPDATE_WINDOW_HEIGHT", val);
        });

        return {
            skinClasses,
            enableScrollToTop,
            // 确认弹窗
            content: "",
            visible: false,
            title: "",
            confirmText: "",
            cancelText: "",
            confirmCallback: () => {},
            cancelCallback: () => {},
        };
    },
    methods: {
        // 如果有visitToken，则说明是重管理后台跳转过来，直接静默登录
        async redirectPage() {
            const obj = await parseURLParams(location.href);
            if (obj?.visit) {
                this.$store.commit("user/UPDATE_VISIT_TOKEN", obj.visit);
                const res = await getManageUserVO();
                const userInfo = {
                    merchantId: obj.merId,
                    ...res,
                };
                store.dispatch("user/silentLogin", userInfo);
                this.$router.replace("/");
            }
        },
        // 修改中文模式下的字体
        setBodyFontFamily() {
            const curLocale = localStorage.getItem("posbee_lang");
            if (curLocale === "zh-hans") {
                document.body.style = 'font-family: ""';
                // let root = document.querySelector(":root")
                // root.style.setProperty("--font-family-monospace","")
                // root.style.setProperty("--font-family-sans-serif","")
                // document.documentElement.style.setProperty("--font-family-sans-serif", "");
            }
        },
    },
};
</script>
