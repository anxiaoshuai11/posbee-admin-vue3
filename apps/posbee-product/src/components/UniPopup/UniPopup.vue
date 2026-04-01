<template>
    <Drawer
        v-model="visible"
        :placement="normalizedMode"
        :mask-closable="maskClosable"
        :z-index="zIndex"
        :max-height="maxHeight"
        :side-width="sideWidth"
    >
        <slot />
    </Drawer>
</template>

<script>
import Drawer from '@/components/Drawer/Drawer.vue';

/** uni-app 常见 mode 与 Drawer placement 对齐 */
const MODE_MAP = {
    bottom: 'bottom',
    top: 'top',
    left: 'left',
    right: 'right',
    center: 'bottom'
};

export default {
    name: 'UniPopup',
    components: { Drawer },
    props: {
        maskClosable: {
            type: Boolean,
            default: true
        },
        zIndex: {
            type: Number,
            default: 9999
        },
        maxHeight: {
            type: String,
            default: '90vh'
        },
        sideWidth: {
            type: String,
            default: 'min(85vw, 360px)'
        }
    },
    data() {
        return {
            visible: false,
            mode: 'bottom'
        };
    },
    computed: {
        normalizedMode() {
            return MODE_MAP[this.mode] || 'bottom';
        }
    },
    methods: {
        /**
         * @param {'bottom'|'top'|'left'|'right'|'center'} [placement='bottom'] 与 uni-popup 一致
         */
        open(placement = 'bottom') {
            const allowed = ['bottom', 'top', 'left', 'right', 'center'];
            this.mode = allowed.includes(placement) ? placement : 'bottom';
            this.visible = true;
        },
        close() {
            this.visible = false;
        }
    }
};
</script>
