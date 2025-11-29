<template>
    <div id="sidebarWrp" class="sidebarWrp" :class="toggleClass" @click="$emit('containerClick')">
        <b-row v-if="showHeader" class="d-flex justify-content-center" style="background-color: #ffffff; box-shadow: 0px -1px 0px 0px rgba(0, 0, 0, 0.1) inset">
            <b-col class="headerWrpSpace">
                <div class="headerWrp d-flex align-items-center">
                    <div v-if="!$slots.title">
                        <div class="titleWrp font-large-1 font-weight-bolder">{{ title }}</div>
                        <div class="ml-20">{{ router }}</div>
                    </div>
                    <!-- 自定义title插槽 -->
                    <slot name="title"></slot>
                    <div class="buttonWrp">
                        <!-- 自定义header的右侧插槽 -->
                        <slot name="footer"></slot>
                        <div v-if="pSideBarType === 'default' && !$slots.footer">
                            <div class="d-flex">
                                <!-- 自定义按钮插槽 -->
                                <slot name="customBtn"></slot>
                                <SubmitButton
                                    style="min-width: 6.42rem"
                                    class="mr-20"
                                    :disabled="submitBtnDisable"
                                    :loading="submitLoading"
                                    :text="confirmButtonText"
                                    @click="$emit('confirm', { showSubmitLoading })"
                                />
                                <b-button class="ws-noWrp w-90 font-weight-bolder" variant="outline-danger" @click="cancelBtn">{{ $t('closeBtn') }}</b-button>
                            </div>
                        </div>
                        <div v-if="pSideBarType === 'closeSave' && !$slots.footer">
                            <SubmitButton style="min-width: 6.42rem" class="mr-20" :loading="submitLoading" :text="$t('save')" @click="$emit('confirm', { showSubmitLoading })" />
                            <svg class="cursor-pointer user-select-none" @click="cancelBtn" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M30 10L10 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                <path d="M10 10L30 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                        </div>
                        <div v-if="pSideBarType === 'close' && !$slots.footer">
                            <b-button class="ws-noWrp w-90 font-weight-bolder" variant="outline-danger" @click="cancelBtn">{{ $t('closeBtn') }}</b-button>
                        </div>
                    </div>
                </div>
            </b-col>
        </b-row>
        <div class="flex-fill d-flex flex-column" style="overflow-x: hidden; overflow-y: auto">
            <slot v-if="visible"></slot>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        //标题
        title: {
            type: String,
            default: ''
        },
        //副标题
        router: {
            type: String,
            default: ''
        },
        pSideBarType: {
            type: String,
            //closeSave 关闭并保存,close 关闭,default 默认
            default: 'default'
        },
        // 保存按钮文字
        confirmButtonText: {
            type: String,
            default: function () {
                return this.$t('save');
            }
        },
        // 是否显示header, 隐藏header的话，弹窗内容完全自定义
        showHeader: {
            type: Boolean,
            default: true
        },
        // 保存按钮是否禁用
        submitBtnDisable: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            toggleClass: '',
            submitLoading: false
        };
    },
    watch: {
        visible(newVal) {
            this.submitLoading = false;
            this.toggleClass = newVal ? 'showPopup' : '';
        }
    },
    methods: {
        cancelBtn() {
            if (this.$listeners['cancel']) {
                this.$emit('cancel');
            } else {
                this.$emit('update:visible', false);
            }
        },
        showSubmitLoading(val) {
            this.submitLoading = val;
        }
    }
};
</script>

<style lang="scss" scoped>
.sidebarWrp {
    width: 100vw;
    height: 100vh;
    background-color: #fafafa;
    position: fixed;
    top: 100vh;
    left: 0;
    z-index: 1040;
    transition: all 500ms;
    display: flex;
    flex-direction: column;

    .headerWrpSpace {
        padding: 0 88px 0 120px;
    }

    .headerWrp {
        width: 100%;
        // padding: 36px 0 20px 0;
        position: relative;
        height: 72px;
        line-height: 2.5;

        .titleWrp {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            width: 50vw;
        }

        .buttonWrp {
            position: absolute;
            top: 50%;
            right: 0;
            transform: translate(0, -50%);
        }
    }
}

.showPopup {
    top: 0;
}

@media screen and (max-width: 576px) {
    .headerWrpSpace {
        padding: 0 30px !important;
        .headerWrp {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
            .titleWrp {
                font-size: 20px !important;
            }
            .buttonWrp {
                position: unset !important;
                transform: unset !important;
            }
        }
    }
}
</style>
