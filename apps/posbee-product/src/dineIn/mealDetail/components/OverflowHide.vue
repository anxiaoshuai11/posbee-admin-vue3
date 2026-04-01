<template>
    <div class="OverflowEllipsis">
        <!-- 可见的 -->
        <div v-if="isAdjustFinish" ref="contentBox" class="content-box">
            <span class="text" :class="{ 'u-line-2': showAll }">
                {{ viewContent }}
            </span>
            <template v-if="isOverflow && content.length > 0">
                <div v-if="showAll" class="toggleBtn">
                    <span v-if="showButton" @click="toggleShowAll">
                        {{ btnText }}
                    </span>
                    <img class="icon" src="@/assets/images/common/icon_right_blue.png" alt="return icon" />
                </div>
            </template>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        content: {
            type: String,
            default: ''
        },
        line: {
            type: Number,
            default: 1
        },
        showButton: {
            type: Boolean,
            default: true
        },
        needPutAwayBtn: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            viewContentLength: 0,
            foldViewContentLength: 0,
            showAll: false,
            isOverflow: true,
            isOverFlowHeight: 0,
            isAdjustFinish: false,
            lineHetght: 20
        };
    },
    watch: {
        content: {
            handler() {
                this.init();
                this.$nextTick(() => {
                    this.content && this.adjustContentLength();
                });
            },
            immediate: true
        }
    },
    computed: {
        viewContent() {
            return this.content;
        },
        btnText() {
            return this.showAll ? this.$t('more') : '';
        }
    },
    mounted() {
        this.getIsOverFlowHeight();
    },
    methods: {
        init() {
            this.viewContentLength = this.content.length || 0;
            this.isOverflow = true;
            this.showAll = false;
            this.isAdjustFinish = true;
        },
        getIsOverFlowHeight() {
            this.$nextTick(() => {
                const textEl = this.$el?.querySelector('.text');
                if (textEl) {
                    this.isOverFlowHeight = this.lineHetght * this.line;
                }
            });
        },
        checkIsOverflow() {
            return new Promise((resolve) => {
                this.$nextTick(() => {
                    const el = this.$refs.contentBox;
                    if (el) {
                        const isOverflow = el.getBoundingClientRect().height > this.isOverFlowHeight;
                        resolve(isOverflow);
                    } else {
                        resolve(false);
                    }
                });
            });
        },
        async adjustContentLength(start = 0, end = this.content.length) {
            if (start + 1 >= end) {
                this.foldViewContentLength = this.viewContentLength;
                this.isOverflow = this.content.length > this.viewContentLength;
                this.isAdjustFinish = true;
                return;
            }
            const isOverflow = await this.checkIsOverflow();
            this.showAll = isOverflow;
        },
        toggleShowAll() {
            this.showAll = !this.showAll;
        }
    }
};
</script>

<style scoped>
.OverflowEllipsis {
    position: relative;
}

.unitrow {
    visibility: hidden;
    position: absolute;
    padding: 0;
    margin: 0;
}

.toggleBtn {
    margin-left: 14px;
    white-space: nowrap;
    cursor: pointer;
    color: #7469f4;
    font-size: 12px;
    display: flex;
    align-items: center;
}

.content-box-copy {
    visibility: hidden;
    position: absolute;
}

.content-box {
    display: flex;
    justify-content: space-between;
}

.icon {
    width: 12px;
    height: 12px;
}

.text {
    font-weight: 500;
    font-size: 14px;
    line-height: 17px;
    color: #999999;
    white-space: normal;

    word-wrap: break-word;
}

.u-line-2 {
    word-break: unset;
    overflow-wrap: break-word !important;
}
</style>
