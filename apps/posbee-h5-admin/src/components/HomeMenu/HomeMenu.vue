<template>
    <div class="subMenu px-0 d-flex flex-column">
        <div class="contentWrp">
            <div class="headerWrp">
                <div class="title">
                    {{ title }}
                </div>
                <SubNav v-if="isSwitch ? modal === 'list' : true" :menus="menus" direction="column" class="subnavWrp subnavColumn"></SubNav>
                <SubNav v-if="isSwitch ? modal === 'list' : true" :menus="menus" direction="row" class="subnavWrp subnavRow"></SubNav>
            </div>
            <div class="menusWrp w-100 flex-fill" v-if="isSwitch ? modal === 'list' : true">
                <slot></slot>
                <div class="modeWrp" :class="[isSwitch ? 'modeWrp-pr' : '']">
                    <div class="cardWrp" :id="item.menus.type" :class="posClass" v-for="item in options" :key="item.menus.type">
                        <!-- <div class="title">{{ $t(`${item.menus.label}`) }}</div> 不要 -->
                        <div class="itemWrp py-20 cursor-pointer user-select-none" v-for="(obj, index) in item.list" :key="index" @click="$emit('clickItem', obj)">
                            <div class="menuWrp">
                                <div class="text d-flex items-align-center" v-if="obj.label">
                                    <span class="mr-8">{{ $t(`${obj.label}`) }}</span>
                                    <b-button v-if="obj.urlBtn" size="sm" variant="primary" class="ws-noWrp iconWrp--btn d-sm-inline-block d-md-inline-block d-lg-none" @click.stop="$emit('copyFun')">
                                        {{ $t(obj.urlBtn) }}
                                    </b-button>
                                </div>
                                <div class="remark">{{ $t(`${obj.remark}`) }}</div>
                            </div>
                            <div class="iconWrp">
                                <div v-if="obj.urlBtn" class="right-wrap">
                                    <b-img class="icon-code" src="@/assets/images/icons/icon_code.png" height="14px" width="22px" alt="" @click.stop="$emit('codeFun')" />
                                    <b-button size="sm" variant="primary" class="ws-noWrp iconWrp--btn d-none d-lg-inline-block" @click.stop="$emit('copyFun')">{{ $t(obj.urlBtn) }}</b-button>
                                </div>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" class="iconfill">
                                    <path
                                        fill-rule="evenodd"
                                        clip-rule="evenodd"
                                        d="M9.2997 18.2423C9.69931 18.5859 10.3472 18.5859 10.7468 18.2423L16.7003 13.1223C17.0999 12.7786 17.0999 12.2214 16.7003 11.8777L10.7468 6.75775C10.3472 6.41408 9.69931 6.41408 9.2997 6.75775C8.9001 7.10141 8.9001 7.65859 9.2997 8.00225L14.5296 12.5L9.2997 16.9977C8.9001 17.3414 8.9001 17.8986 9.2997 18.2423Z"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="blankWrp" class="w-full"></div>
            </div>
            <div class="icon" v-show="isSwitch">
                <svg
                    class="cursor-pointer"
                    xmlns="http://www.w3.org/2000/svg"
                    width="40"
                    height="40"
                    viewBox="0 0 40 40"
                    :class="modal === 'list' ? 'active-iconItem' : 'iconItem'"
                    @click="onclickIcon('list')"
                >
                    <path
                        d="M10.3093 8.33398C10.8808 8.33398 11.3656 8.5171 11.7636 8.88334C12.1616 9.24958 12.3606 9.70257 12.3606 10.2423V11.7169C12.3606 12.2566 12.1616 12.7144 11.7636 13.0903C11.3656 13.4662 10.8808 13.6541 10.3093 13.6541H8.68668C8.13559 13.6541 7.66104 13.4662 7.26303 13.0903C6.86502 12.7144 6.66602 12.2566 6.66602 11.7169V10.2423C6.66602 9.70257 6.86502 9.24958 7.26303 8.88334C7.66104 8.5171 8.13559 8.33398 8.68668 8.33398H10.3093ZM31.312 8.33398C31.8631 8.33398 32.3377 8.5171 32.7357 8.88334C33.1337 9.24958 33.3327 9.70257 33.3327 10.2423V11.7169C33.3327 12.2566 33.1337 12.7144 32.7357 13.0903C32.3377 13.4662 31.8631 13.6541 31.312 13.6541H18.2389C17.6674 13.6541 17.1827 13.4662 16.7847 13.0903C16.3866 12.7144 16.1876 12.2566 16.1876 11.7169V10.2423C16.1876 9.70257 16.3866 9.24958 16.7847 8.88334C17.1827 8.5171 17.6674 8.33398 18.2389 8.33398H31.312ZM10.3093 17.3261C10.8808 17.3261 11.3656 17.5141 11.7636 17.89C12.1616 18.2658 12.3606 18.7236 12.3606 19.2634V20.7379C12.3606 21.2584 12.1616 21.7066 11.7636 22.0824C11.3656 22.4583 10.8808 22.6463 10.3093 22.6463H8.68668C8.13559 22.6463 7.66104 22.4583 7.26303 22.0824C6.86502 21.7066 6.66602 21.2584 6.66602 20.7379V19.2634C6.66602 18.7236 6.86502 18.2658 7.26303 17.89C7.66104 17.5141 8.13559 17.3261 8.68668 17.3261H10.3093ZM31.312 17.3261C31.8631 17.3261 32.3377 17.5141 32.7357 17.89C33.1337 18.2658 33.3327 18.7236 33.3327 19.2634V20.7379C33.3327 21.2584 33.1337 21.7066 32.7357 22.0824C32.3377 22.4583 31.8631 22.6463 31.312 22.6463H18.2389C17.6674 22.6463 17.1827 22.4583 16.7847 22.0824C16.3866 21.7066 16.1876 21.2584 16.1876 20.7379V19.2634C16.1876 18.7236 16.3866 18.2658 16.7847 17.89C17.1827 17.5141 17.6674 17.3261 18.2389 17.3261H31.312ZM10.3093 26.3472C10.8808 26.3472 11.3656 26.5351 11.7636 26.911C12.1616 27.2869 12.3606 27.7351 12.3606 28.2555V29.7301C12.3606 30.2698 12.1616 30.7276 11.7636 31.1035C11.3656 31.4794 10.8808 31.6673 10.3093 31.6673H8.68668C8.13559 31.6673 7.66104 31.4794 7.26303 31.1035C6.86502 30.7276 6.66602 30.2698 6.66602 29.7301V28.2555C6.66602 27.7351 6.86502 27.2869 7.26303 26.911C7.66104 26.5351 8.13559 26.3472 8.68668 26.3472H10.3093ZM31.312 26.3472C31.8631 26.3472 32.3377 26.5351 32.7357 26.911C33.1337 27.2869 33.3327 27.7351 33.3327 28.2555V29.7301C33.3327 30.2698 33.1337 30.7276 32.7357 31.1035C32.3377 31.4794 31.8631 31.6673 31.312 31.6673H18.2389C17.6674 31.6673 17.1827 31.4794 16.7847 31.1035C16.3866 30.7276 16.1876 30.2698 16.1876 29.7301V28.2555C16.1876 27.7351 16.3866 27.2869 16.7847 26.911C17.1827 26.5351 17.6674 26.3472 18.2389 26.3472H31.312Z"
                    />
                </svg>
                <svg
                    class="cursor-pointer"
                    xmlns="http://www.w3.org/2000/svg"
                    width="40"
                    height="40"
                    viewBox="0 0 40 40"
                    :class="modal === 'card' ? 'active-iconItem' : 'iconItem'"
                    @click="onclickIcon('card')"
                >
                    <path
                        d="M7.6184 6.66602H18.3327C18.8587 6.66602 19.2851 7.09241 19.2851 7.6184V17.5291C19.2851 18.0551 18.8587 18.4815 18.3327 18.4815H7.6184C7.09241 18.4815 6.66602 18.0551 6.66602 17.5291V7.6184C6.66602 7.09241 7.09241 6.66602 7.6184 6.66602ZM8.80887 8.57078C8.74573 8.57078 8.68517 8.59586 8.64051 8.64051C8.59586 8.68517 8.57078 8.74573 8.57078 8.80887V16.3386C8.57078 16.4018 8.59586 16.4623 8.64051 16.507C8.68517 16.5516 8.74573 16.5767 8.80887 16.5767H17.1422C17.2054 16.5767 17.2659 16.5516 17.3106 16.507C17.3552 16.4623 17.3803 16.4018 17.3803 16.3386V8.80887C17.3803 8.74573 17.3552 8.68517 17.3106 8.64051C17.2659 8.59586 17.2054 8.57078 17.1422 8.57078H8.80887ZM7.6184 19.9101H18.3327C18.8587 19.9101 19.2851 20.3365 19.2851 20.8624V32.3803C19.2851 32.9063 18.8587 33.3327 18.3327 33.3327H7.6184C7.09241 33.3327 6.66602 32.9063 6.66602 32.3803V20.8624C6.66602 20.3365 7.09241 19.9101 7.6184 19.9101ZM8.80887 21.8148C8.74573 21.8148 8.68517 21.8399 8.64051 21.8846C8.59586 21.9292 8.57078 21.9898 8.57078 22.0529V31.1898C8.57078 31.253 8.59586 31.3135 8.64051 31.3582C8.68517 31.4028 8.74573 31.4279 8.80887 31.4279H17.1422C17.2054 31.4279 17.2659 31.4028 17.3106 31.3582C17.3552 31.3135 17.3803 31.253 17.3803 31.1898V22.0529C17.3803 21.9898 17.3552 21.9292 17.3106 21.8846C17.2659 21.8399 17.2054 21.8148 17.1422 21.8148H8.80887ZM21.666 6.66602H32.3803C32.9063 6.66602 33.3327 7.09241 33.3327 7.6184V21.9041C33.3327 22.4301 32.9063 22.8565 32.3803 22.8565H21.666C21.14 22.8565 20.7136 22.4301 20.7136 21.9041V7.6184C20.7136 7.09241 21.14 6.66602 21.666 6.66602ZM22.8565 8.57078C22.7933 8.57078 22.7328 8.59586 22.6881 8.64051C22.6435 8.68517 22.6184 8.74573 22.6184 8.80887V20.7136C22.6184 20.7768 22.6435 20.8373 22.6881 20.882C22.7328 20.9266 22.7933 20.9517 22.8565 20.9517H31.1898C31.253 20.9517 31.3135 20.9266 31.3582 20.882C31.4028 20.8373 31.4279 20.7768 31.4279 20.7136V8.80887C31.4279 8.74573 31.4028 8.68517 31.3582 8.64051C31.3135 8.59586 31.253 8.57078 31.1898 8.57078H22.8565ZM21.666 24.2851H32.3803C32.9063 24.2851 33.3327 24.7115 33.3327 25.2374V32.3803C33.3327 32.9063 32.9063 33.3327 32.3803 33.3327H21.666C21.14 33.3327 20.7136 32.9063 20.7136 32.3803V25.2374C20.7136 24.7115 21.14 24.2851 21.666 24.2851ZM22.8565 26.1898C22.7933 26.1898 22.7328 26.2149 22.6881 26.2596C22.6435 26.3042 22.6184 26.3648 22.6184 26.4279V31.1898C22.6184 31.253 22.6435 31.3135 22.6881 31.3582C22.7328 31.4028 22.7933 31.4279 22.8565 31.4279H31.1898C31.253 31.4279 31.3135 31.4028 31.3582 31.3582C31.4028 31.3135 31.4279 31.253 31.4279 31.1898V26.4279C31.4279 26.3648 31.4028 26.3042 31.3582 26.2596C31.3135 26.2149 31.253 26.1898 31.1898 26.1898H22.8565Z"
                    />
                </svg>
            </div>
        </div>
        <div class="cardModal" v-if="isSwitch && modal === 'card'">
            <div v-for="(item, index) in options" :key="index">
                <div class="menuCard pb-1">{{ $t(`${item.menus.label}`) }}</div>
                <NavCard :menus="item.list" />
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        options: {
            type: Array,
            default: () => []
        },
        isSwitch: {
            type: Boolean //true时开启列表和卡片模式的切换
        }
    },
    data() {
        return {
            posClass: 'homeMenuPos',
            scrollContainerId: 'homeMenuPosContainer',
            positionId: ''
        };
    },
    methods: {
        onclickIcon(modal) {
            this.$store.commit('report/UPDATE_MODAL', modal);
        }
    },
    computed: {
        menus() {
            return (
                this.options?.map((item) => {
                    return item.menus;
                }) || []
            );
        },
        modal() {
            return this.$store.state.report.modal;
        }
    }
};
</script>

<style lang="scss" scoped>
.subMenu {
    width: 100%;
    color: #333333;
    box-sizing: border-box;
    //position: relative;

    .contentWrp {
        font-weight: bold;
        font-size: 24px;
        margin-bottom: 20px;
        box-sizing: border-box;
        // height: 72px;
        flex-wrap: nowrap;
        display: flex;
        justify-content: space-between;
        .headerWrp {
            height: 100%;
            position: sticky;
            top: 0;
            gap: 20px;
            .title {
                width: 165px;
            }
        }

        .menusWrp {
            // width: 85%;
            display: flex;
            // align-items: flex-start;
            flex-direction: column;
            justify-content: flex-start;

            .modeWrp {
                width: 100%;
            }
            .modeWrp-pr {
                padding-right: 20px;
            }
        }

        .icon {
            width: 100px;
            height: 100%;
            display: flex;
            flex-wrap: nowrap;
            align-items: flex-start;
            position: sticky;
            top: 0;
            .active-iconItem {
                fill: #695aff;
            }

            .iconItem {
                fill: #cccccc;
            }
        }
    }

    .cardModal {
        width: 86%;

        .menuCard {
            color: var(--b-20, #333);
            font-feature-settings: 'clig' off, 'liga' off;
            font-size: 20px;
            font-style: normal;
            font-weight: 400;
            line-height: normal;
        }
    }
}

.cardWrp {
    width: 100%;
    padding: 12px 40px 12px 40px;
    background-color: #ffffff;
    color: #333333;
    box-sizing: border-box;

    &:nth-child(n + 2) {
        margin-top: 22px;
    }

    .itemWrp {
        width: 100%;
        /*height: 114px;*/
        display: flex;
        justify-content: space-between;
        box-sizing: border-box;

        &:hover {
            .menuWrp {
                color: #695aff;

                .remark {
                    color: #695aff !important;
                }
            }

            .iconfill {
                fill: #695aff !important;
            }
        }

        &:last-child {
            border: none;
        }

        .menuWrp {
            width: 90%;

            .text {
                font-weight: 700;
                font-size: 18px;
                line-height: 24px;
                margin-bottom: 12px;
            }

            .remark {
                color: #999999;
                font-weight: 400;
                font-size: 16px;
                line-height: 24px;
            }
        }

        .iconWrp {
            width: 20%;
            height: inherit;
            display: flex;
            justify-content: center;
            align-items: flex-end;
            flex-direction: column;
            .right-wrap {
                display: flex;
                align-items: center;
                margin-bottom: 10px;
                .icon-code {
                    margin-right: 10px;
                    width: 30px;
                    height: 30px;
                }
            }

            .iconfill {
                fill: #333;
            }

            &--btn {
            }
        }
    }
}
@media screen and (max-width: 576px) {
    .subMenu {
        & > .contentWrp {
            flex-direction: column !important;
            & > .headerWrp {
                display: flex;
                flex-direction: row !important;
                justify-content: space-between !important;
                align-items: center;
                margin-bottom: 1rem;
                & > .title {
                    width: auto;
                    max-width: 160px;
                }
                & > .subnavWrp {
                    flex: 1;
                    overflow-x: auto;
                }
                & > .subnavColumn {
                    display: none;
                }
                & > .subnavRow {
                    display: flex;
                }
                & > ::before {
                    content: '';
                    background-color: #f5f5f5;
                    position: absolute;
                    top: -5rem;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: -1;
                }
            }
            & > .menusWrp {
            }
        }
    }
}
@media screen and (min-width: 576px) {
    .subMenu {
        & > .contentWrp {
            flex-direction: row !important;
            & > .headerWrp {
                display: flex;
                flex-direction: column !important;

                & > .subnavColumn {
                    display: flex;
                }
                & > .subnavRow {
                    display: none;
                }
            }
            & > .menusWrp {
            }
        }
    }
}
</style>
