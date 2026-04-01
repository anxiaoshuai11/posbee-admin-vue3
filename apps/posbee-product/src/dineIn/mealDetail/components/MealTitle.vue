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
        restrictText() {
            const minNum = this.item?.minNum;
            const maxNum = this.item?.maxNum;
            if (minNum && !maxNum) {
                return `${this.$t('required')} ${minNum}`;
            }
            if (minNum === maxNum) {
                return `${this.$t('required')} ${minNum}`;
            }
            if (minNum && maxNum) {
                return `${this.$t('required')} ${minNum} ~ ${maxNum}`;
            }
            if (!minNum && maxNum) {
                return `${this.$t('optional')} ${maxNum}`;
            }
        },
        isShowRightText() {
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
        font-size: 16px;
        font-weight: 600;
        color: #333333;
    }
    .title-right {
        font-size: 12px;
        font-weight: 500;
        color: #666;
        margin-right: 10px;
    }
}
</style>
