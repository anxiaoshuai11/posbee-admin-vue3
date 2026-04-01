<template>
    <div class="modal-overlay" v-show="visible" style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:999;display:flex;align-items:center;justify-content:center;">
            <div class="modal-content" style="background:#fff;border-radius:8px;padding:20px;">
        <div class="qrModal">
            <img class="img" src="@/assets/images/cart/location.svg">
            <div>
                <div>
                    {{ $t('outsideOrdering') }}
                </div>
                <div>{{ $t('orderArriving') }}</div>
            </div>
            <button class="base loginBtn" @click="$emit('close')">
                <a href="javascript:void(0);" role="button">
                    <span class="text">{{ $t('confirm') }}</span>
                </a>
            </button>
        </div>
    </div>
        </div>
</template>

<script>
export default {
    props: {
        visible: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {};
    }
};
</script>

<style lang="scss" scoped>
.qrModal {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    .img {
        width: 102px;
        height: 93px;
        margin-bottom: 20px;
    }
}

.base {
    min-width: 100px;
    width: fit-content;
    padding: 0 20px;
    height: 41px;
    display: flex;
    align-items: center;
    justify-content: center;
    font: var(--normal-font);
    font-size: 15px;
    line-height: 21px;
    border-radius: 19px;
    white-space: nowrap;
}

.loginBtn {
    margin: 0 0 0 16px;
    background-color: #7469f4;
    margin-top: 30px;
    .text {
        color: #ffffff;
        font-weight: 500;
    }
}
</style>
