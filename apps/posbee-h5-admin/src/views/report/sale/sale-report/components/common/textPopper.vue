<template>
    <div class="pos-popper">
        <span>{{ title }}</span>
        <el-popover :placement="currentBreakPoint == 'xs' ? 'bottom' : direction" :popper-class="lang == 'en' ? 'popperTextClassEN' : 'popperTextClassZH'" trigger="click">
            <slot></slot>
            <img slot="reference" src="@/assets/image/report/more_icon.svg" alt="" />
        </el-popover>
    </div>
</template>
<script>
import { mapGetters } from 'vuex';
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        direction: {
            type: String,
            default: 'right'
        }
    },
    data() {
        return {
            lang: localStorage.getItem('posbee_lang')
        };
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint'])
    }
};
</script>
<style lang="scss">
.popperTextClassZH {
    padding: 20px 24px !important;
    font-size: 16px !important;
    width: auto;
    max-width: unset !important;
    border-radius: 20px !important;
    box-sizing: border-box !important;
    color: #4a4a4a !important;
}
.popperTextClassEN {
    padding: 20px 24px !important;
    font-size: 16px !important;
    width: auto;
    max-width: unset !important;
    color: #4a4a4a !important;
    border-radius: 20px !important;
    box-sizing: border-box !important;
    word-break: keep-all !important;
    overflow-wrap: break-word !important; /* 允许长单词换行 */
}

@media screen and (max-width: 750px) {
    .fullTextClass,
    .popperTextClassZH,
    .popperTextClassEN {
        padding: 1.25rem 0.9rem !important;
        font-size: 0.9rem;
    }
}
</style>
<style lang="scss" scoped>
.pos-popper {
    img {
        width: 20px;
        height: 20px;
        margin-left: 10px;
        cursor: pointer;
        position: relative;
        top: -2px;
    }
}
@media screen and (max-width: 750px) {
    .pos-popper {
        img {
            width: 1rem;
            height: 1rem;
            margin-left: 0.4rem;
        }
    }
}
</style>
