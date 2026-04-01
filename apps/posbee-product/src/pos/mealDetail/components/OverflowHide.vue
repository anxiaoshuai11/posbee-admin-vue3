<template>
    <div class="OverflowEllipsis">
        <!-- 可见的 -->
        <div v-if="isAdjustFinish" ref="contentBox" id="contentBox" class="content-box">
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
        //是否显示收起按钮
        needPutAwayBtn: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            viewContentLength: 0, //控制展示长度
            foldViewContentLength: 0, //记录展示特定行数的文本长度
            showAll: false, //文本展示状态
            isOverflow: true, //文本是否超出指定行数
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
                    // console.log('content length:',this.content.length);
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
            this.viewContentLength = this.content.length || 0; //初始化长度用于自动长度调整
            this.isOverflow = true;
            this.showAll = false;
            this.isAdjustFinish = true;
        },
        getIsOverFlowHeight() {
            const textNode = this.$refs.contentBox?.querySelector('.text');
            if (!textNode) {
                this.isOverFlowHeight = this.lineHetght * this.line;
                return;
            }
            const computedStyle = window.getComputedStyle(textNode);
            const lineHeight = parseFloat(computedStyle.lineHeight) || this.lineHetght;
            this.isOverFlowHeight = lineHeight * this.line;
        },
        checkIsOverflow() {
            return new Promise((resolve, reject) => {
                const contentBox = this.$refs.contentBox;
                if (!contentBox) {
                    resolve(false);
                    return;
                }
                const rect = contentBox.getBoundingClientRect();
                const isOverflow = rect.height > this.isOverFlowHeight;
                resolve(isOverflow);
            });
        },
        /**
         * 根据内容长度动态调整视图内容的长度。
         *
         * @param {number} start - 调整开始位置的索引，默认为 0
         * @param {number} end - 调整结束位置的索引，默认为 content 的长度
         **/
        async adjustContentLength(start = 0, end = this.content.length) {
            // console.log(start, end);
            // 当 start 和 end 相差不大时，调整完成
            if (start + 1 >= end) {
                this.foldViewContentLength = this.viewContentLength;
                this.isOverflow = this.content.length > this.viewContentLength;
                this.isAdjustFinish = true;
                return;
            }
            // 检查是否内容溢出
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
