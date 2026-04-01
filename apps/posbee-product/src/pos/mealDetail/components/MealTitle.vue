<template>
    <div class="title-container">
        <div class="title">
            <slot>
                {{ title }}
            </slot>
        </div>
        <div class="title-right" v-if="isShowRightText">
            <span>{{ restrictText }}</span>
        </div>
    </div>
</template>
<script>
export default {
    name: 'MealTitle',
    props: {
        item: {
            type: Object,
            default: () => {}
        }
    },
    computed: {
        // 返回口味选择数量规则文字
        restrictText() {
            const minNum = this.item?.minNum;
            const maxNum = this.item?.maxNum;
            // 最小值并且没有最大值
            if (minNum && !maxNum) {
                return `${this.$t('required')} ${minNum}`;
            }
            // 最小值与最大值最大值相等
            if (minNum === maxNum) {
                return `${this.$t('required')} ${minNum}`;
            }
            // 最小值与最大值同时存在
            if (minNum && maxNum) {
                return `${this.$t('required')} ${minNum} ~ ${maxNum}`;
            }
            // 最小值为0或者为空最大值存在
            if (!minNum && maxNum) {
                return `${this.$t('optional')} ${maxNum}`;
            }
        },
        // 是否显示口味数量选择规则
        isShowRightText() {
            // 如果都为空不显示提示文字
            const minNum = this.item?.minNum ?? null;
            const maxNum = this.item?.maxNum ?? null;
            return !(minNum === null && maxNum === null);
        },
        title() {
            return this.item?.name ?? '';
        }
    }
};
</script>
<style scoped lang="scss">
.title-container {
    width: inherit;
    display: flex;
    justify-content: space-between;
    margin: 15px 0;
    font-size: 16px;
    font-weight: 500;
    box-sizing: border-box;
    .title {
        padding-left: 10px;
        position: relative;
        font-size: 18px;
        font-weight: 600;
        color: #333333;
    }
    .title-right {
        font-size: 13px;
        font-weight: 500;
        color: #666;
        margin-right: 10px;
    }
}
</style>
