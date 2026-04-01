<template>
    <div class="add">
        <img class="add--liner" src="@/assets/images/address/line.png" alt="" />
        <div class="danger" v-if="item.isDefault">
            <img class="img" src="../../../assets/images/address/position.png" />
            <div class="text">{{ $t('defaultAddress') }}</div>
        </div>
        <!-- <div class="add--imageWrp">
            <img class="icon" src="../../../assets/images/address/icon_positioning.png" alt="position icon" />
        </div> -->
        <div class="add--body">
            <div class="add--body--contentWrp" role="button" @click="onclick">
                <div class="add--body--contentWrp--title">
                    <span class="text">{{ deliveryAddressComputed(item) }}</span>
                </div>
                <div class="wrapper u-line-2">
                    <span class="add--body--contentWrp-remrk">{{ item.consigneeName }}</span>
                    <span class="add--body--contentWrp-remrk">+1{{ phoneFormat(item.consigneeMobile) }}</span>
                </div>
            </div>

            <div class="add--body--editWrp" role="button" @click="onUpdate">
                <img class="btn" src="../../../assets/images/address/edit.png" alt="edit icon" />
            </div>
        </div>
    </div>
</template>

<script>
import { phoneFormat } from '@/utils/index.js';
export default {
    props: {
        item: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {};
    },
    methods: {
        onUpdate() {
            this.$emit('uptate', this.item.id);
        },
        onclick() {
            this.$emit('click', this.item);
        },
        deliveryAddressComputed(item) {
            let address = '';
            if (item.mapDetail && item.mapTitle) {
                // 如果mapDetail包含完整的mapTitle,则不显示mapTitle
                if (item.mapDetail.includes(item.mapTitle)) {
                    address = item.mapDetail;
                } else {
                    address = item.mapTitle + item.mapDetail;
                }
            }
            return address + item.floor + item.buildingName;
        },
        phoneFormat
    }
};
</script>

<style lang="scss" scoped>
.add {
    padding: 0 10px;

    display: flex;
    flex-direction: column;
    justify-content: center;
    &--liner {
        width: 100%;
        height: 0.5px;
        position: absolute;
        top: 0;
    }
    &--body {
        margin: 15px 0;
        display: flex;
        justify-content: space-between;
        background-color: #ffffff;
        border-radius: 15px;
        box-sizing: border-box;
        position: relative;
        &--imageWrp {
            height: inherit;
            margin-right: 16px;
            display: flex;
            align-items: center;
            justify-content: center;

            .icon {
                width: 24px;
                height: 24px;
            }
        }

        &--contentWrp {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;

            &--title {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                overflow: hidden;
                word-break: break-word;
                -ms-word-break: break-all;
                word-wrap: break-word;

                .text {
                    font-weight: 600;
                    font-size: 16px;
                    line-height: 23px;
                }
            }

            &-remrk {
                color: #666666;
                font-weight: 400;
                font-size: 13px;
                line-height: 18px;
                margin-top: 8px;
            }
        }

        &--editWrp {
            width: 24px;
            height: 24px;

            .btn {
                width: 24px;
                height: 24px;
            }
        }
    }

    .danger {
        height: 20px;
        min-width: 70px;
        width: max-content;
        padding: 2px 5px;
        border-radius: 5px;
        background-color: #efe9fd;
        box-sizing: border-box;
        color: #9287f5;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 10px;
        margin-bottom: -10px;
        white-space: nowrap;
        .img {
            width: 12px;
            height: 12px;
        }
        .text {
            font-size: 11px;
            font-weight: 400;
            white-space: nowrap;
        }
    }
}

.wrapper {
    & > .add--contentWrp-remrk:last-child {
        margin-left: 10px;
    }
}

:deep(.u-swipe-action-item__right__button__wrapper) {
    width: 50px;
}

:deep(.u-swipe-action-item__right__button__wrapper__text) {
    line-height: 27px;
    font-size: 16px !important;
}

.u-line-2 {
    overflow-wrap: break-word;
}
</style>
