<template>
    <div class="otherWrp">
        <div class="otherWrp-title title">
            {{ $t('remarks') }}
        </div>
        <a v-if="orderNoteEnable" href="javascript:void(0);" aria-label="remark" class="otherWrp--remark" role="button" @click="inputNote">
            <div class="sub-title u-line-2">
                {{ note ? note : $t('inputTasteRemarks') }}
            </div>
        </a>
    </div>
</template>

<script>
import { useMainStore } from '@/store';
export default {
    props: {
        note: {
            type: String,
            default: ''
        },
        totaoPri: {
            type: Number,
            default: 0
        },
        pointRedeem: {
            type: Boolean,
            default: false
        },
        IntegralSP: {
            type: Object,
            default: () => {
                return {};
            }
        },
        deductibleAmount: {
            type: Number,
            default: 0
        },
        useablePoints: {
            type: Number,
            default: 0
        },
        orderNoteEnable: {
            type: Number,
            default: 1
        }
    },
    data() {
        return {
            customize: {
                price: '',
                active: false
            }
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo; },
        isLogin() { return useMainStore().isLogin; }
    },
    created() {},
    methods: {
        inputNote() {
            this.$emit('clickNote');
        }
    }
};
</script>

<style lang="scss" scoped>
.otherWrp {
    width: 100%;
    &-title {
        width: inherit;
        margin-bottom: 10px;
        @include flex-start;
        font-weight: bold;
        font-size: 16px;
        color: #333;
    }
    &--remark {
        margin-bottom: 10px;
        padding: 14px 15px;
        display: flex;
        border-radius: 10px;
        border: 0.5px solid #dcdcdf;

        .title {
            margin-right: 8px;
            font: 600 14px 'PingFang SC';
            color: #333;
        }

        .sub-title {
            font-size: 14px;
            text-align: left;
            color: #999;
        }
    }

    &--item {
        width: 100%;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &--rightWrp {
            display: flex;
            align-items: center;
        }

        .icon {
            width: 16px;
            height: 16px;
            margin-left: 4px;
        }
    }
}
.sub-title {
    flex: 1;
    font-size: 15px;
    color: #333;
    text-align: right;
}

.u-line-2 {
    overflow-wrap: break-word;
}
</style>
