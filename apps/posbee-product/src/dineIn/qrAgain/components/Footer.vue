<template>
    <div class="footer" role="footer">
        <div class="footer--container">
            <a href="javascript:void(0);" role="button" class="footer--btnWrp" @click="clickSettle">
                <div class="orderConfirm">{{ $t('continueOrder') }}</div>
            </a>
        </div>
    </div>
</template>

<script>
export default {
    methods: {
        clickSettle() { this.$emit('submit'); }
    }
};
</script>

<style lang="scss" scoped>
.footer {
    background-color: #ffffff; max-width: 750px; width: 100%; height: 91px;
    position: fixed; padding: 10px 20px 31px 20px; left: 50%; transform: translateX(-50%);
    z-index: 99; box-sizing: border-box; bottom: 0;
    &--container { width: 100%; display: flex; justify-content: center; align-items: center; }
    &--btnWrp {
        height: 50px; width: 100%; text-align: center; display: flex; flex-direction: column;
        align-items: center; justify-content: center; color: #ffffff; background-color: #7469f4;
        border-radius: 30px; box-sizing: border-box; cursor: pointer;
        .orderConfirm { font-size: 18px; font-weight: 500; }
    }
}
</style>
