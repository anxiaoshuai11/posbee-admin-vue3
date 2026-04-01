<template>
    <Teleport to="body">
        <Transition name="drawer">
            <div
                v-if="modelValue"
                class="drawer-root"
                :class="rootClass"
                role="presentation"
                :style="{ zIndex }"
                :data-placement="placement"
            >
                <div class="drawer-mask" aria-hidden="true" @click="onMaskClick"></div>
                <div
                    class="drawer-panel"
                    role="dialog"
                    aria-modal="true"
                    :style="panelStyle"
                    @click.stop
                >
                    <slot />
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script>
const PLACEMENTS = ['bottom', 'top', 'left', 'right'];

export default {
    name: 'Drawer',
    props: {
        modelValue: {
            type: Boolean,
            default: false
        },
        /**
         * 弹出方向：bottom | top | left | right
         * 与 uni-popup 的 mode 一致
         */
        placement: {
            type: String,
            default: 'bottom',
            validator: (v) => PLACEMENTS.includes(v)
        },
        maskClosable: {
            type: Boolean,
            default: true
        },
        closeOnPressEscape: {
            type: Boolean,
            default: true
        },
        zIndex: {
            type: Number,
            default: 9999
        },
        /** bottom / top：面板最大高度 */
        maxHeight: {
            type: String,
            default: '90vh'
        },
        /** left / right：面板宽度 */
        sideWidth: {
            type: String,
            default: 'min(85vw, 360px)'
        },
        round: {
            type: String,
            default: '15px'
        },
        safeAreaInsetBottom: {
            type: Boolean,
            default: true
        }
    },
    emits: ['update:modelValue', 'open', 'close'],
    computed: {
        rootClass() {
            return `drawer-root--${this.placement}`;
        },
        panelStyle() {
            const safe = this.safeAreaInsetBottom ? 'env(safe-area-inset-bottom, 0px)' : '0px';
            const p = this.placement;
            if (p === 'bottom') {
                return {
                    maxHeight: this.maxHeight,
                    width: '100%',
                    maxWidth: '750px',
                    borderTopLeftRadius: this.round,
                    borderTopRightRadius: this.round,
                    paddingBottom: safe
                };
            }
            if (p === 'top') {
                return {
                    maxHeight: this.maxHeight,
                    width: '100%',
                    maxWidth: '750px',
                    borderBottomLeftRadius: this.round,
                    borderBottomRightRadius: this.round,
                    paddingTop: safe
                };
            }
            if (p === 'left' || p === 'right') {
                return {
                    width: this.sideWidth,
                    maxWidth: this.sideWidth,
                    height: '100%',
                    maxHeight: '100%',
                    borderRadius: '0'
                };
            }
            return {};
        }
    },
    watch: {
        modelValue: {
            handler(val, oldVal) {
                this.toggleBodyScroll(val);
                document.removeEventListener('keydown', this.onDocKeydown);
                if (val) {
                    this.$emit('open');
                    this.$nextTick(() => {
                        document.addEventListener('keydown', this.onDocKeydown);
                    });
                } else if (oldVal !== undefined) {
                    this.$emit('close');
                }
            },
            immediate: true
        }
    },
    beforeUnmount() {
        document.removeEventListener('keydown', this.onDocKeydown);
        this.toggleBodyScroll(false);
    },
    methods: {
        toggleBodyScroll(lock) {
            if (typeof document === 'undefined') return;
            document.body.style.overflow = lock ? 'hidden' : '';
        },
        onMaskClick() {
            if (!this.maskClosable) return;
            this.$emit('update:modelValue', false);
        },
        onEsc() {
            if (!this.closeOnPressEscape) return;
            this.$emit('update:modelValue', false);
        },
        onDocKeydown(e) {
            if (e.key === 'Escape') this.onEsc();
        },
        open() {
            this.$emit('update:modelValue', true);
        },
        close() {
            this.$emit('update:modelValue', false);
        }
    }
};
</script>

<style scoped>
.drawer-root {
    position: fixed;
    inset: 0;
    display: flex;
}

.drawer-root--bottom {
    align-items: flex-end;
    justify-content: center;
}

.drawer-root--top {
    align-items: flex-start;
    justify-content: center;
}

.drawer-root--left {
    flex-direction: row;
    align-items: stretch;
    justify-content: flex-start;
}

.drawer-root--right {
    flex-direction: row;
    align-items: stretch;
    justify-content: flex-end;
}

.drawer-mask {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
}

.drawer-panel {
    position: relative;
    z-index: 1;
    overflow: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    background: #fff;
    box-sizing: border-box;
}

/* 遮罩淡入淡出 */
.drawer-enter-active,
.drawer-leave-active {
    transition: opacity 0.25s ease;
}

.drawer-enter-from,
.drawer-leave-to {
    opacity: 0;
}

.drawer-enter-active .drawer-panel,
.drawer-leave-active .drawer-panel {
    transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
}

/* bottom */
.drawer-enter-from.drawer-root--bottom .drawer-panel,
.drawer-leave-to.drawer-root--bottom .drawer-panel {
    transform: translateY(100%);
}

/* top */
.drawer-enter-from.drawer-root--top .drawer-panel,
.drawer-leave-to.drawer-root--top .drawer-panel {
    transform: translateY(-100%);
}

/* left */
.drawer-enter-from.drawer-root--left .drawer-panel,
.drawer-leave-to.drawer-root--left .drawer-panel {
    transform: translateX(-100%);
}

/* right */
.drawer-enter-from.drawer-root--right .drawer-panel,
.drawer-leave-to.drawer-root--right .drawer-panel {
    transform: translateX(100%);
}
</style>
