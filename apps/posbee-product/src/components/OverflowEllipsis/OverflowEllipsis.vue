<template>
    <div class="OverflowEllipsis">
        <!-- 不可见的  -->
        <!-- #ifndef MP  -->
        <div id="OverflowEllipsis-unitrow" class="unitrow"><br /></div>
        <!-- #endif -->
        <!-- #ifdef MP -->
        <div id="OverflowEllipsis-unitrow" class="unitrow">''</div>
        <!-- #endif -->
        <!-- 隐藏文本长度调整过程 -->
        <div id="OverflowEllipsis-contentBox" class="content-box-copy">
            <span class="text">{{ viewContent }}</span>
            <template v-if="isOverflow && content.length > 0">
                <span v-if="!showAll">...</span>
                <span v-if="showButton" role="button" @click="toggleShowAll" class="toggleBtn">
                    {{ btnText }}
                </span>
            </template>
        </div>
        <!-- 可见的 -->
        <div v-if="isAdjustFinish" class="content-box">
            <span class="text">{{ viewContent }}</span>
            <template v-if="isOverflow && content.length > 0">
                <span v-if="!showAll" class="text">...</span>
                <span v-if="showButton" role="button" @click="toggleShowAll" class="toggleBtn">
                    {{ btnText }}
                </span>
            </template>
        </div>
    </div>
</template>

<script>
export default {
    name: 'OverflowEllipsis',
    props: {
        content: String,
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
            isAdjustFinish: false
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
            return this.content.slice(0, this.viewContentLength);
        },
        btnText() {
            if (this.needPutAwayBtn && this.showAll) {
                return this.showAll ? '收起' : '更多';
            }
            return this.showAll ? '' : '更多';
        }
    },
    mounted() {
        this.getIsOverFlowHeight();
    },
    methods: {
        init() {
            this.viewContentLength = this.content.length; //初始化长度用于自动长度调整
            this.isOverflow = true;
            this.showAll = false;
            this.isAdjustFinish = false;
        },
        getIsOverFlowHeight() {
            (() => { const el = document.querySelector('#OverflowEllipsis-unitrow'); if (el) { const rect = el.getBoundingClientRect(); 
                    this.isOverFlowHeight = el.getBoundingClientRect().height * this.line;
                 } })();
        },
        checkIsOverflow() {
            return new Promise((resolve, reject) => {
                (() => { const el = document.querySelector('#OverflowEllipsis-contentBox'); if (el) { const rect = el.getBoundingClientRect(); 
                        // console.log(el.getBoundingClientRect().height, this.isOverFlowHeight);
                        const isOverflow = el.getBoundingClientRect().height > this.isOverFlowHeight;
                        resolve(isOverflow);
                     } })();
            });
        },
        async adjustContentLength(start = 0, end = this.content.length) {
            // console.log(start, end);
            if (start + 1 >= end) {
                this.foldViewContentLength = this.viewContentLength;
                this.isOverflow = this.content.length > this.viewContentLength;
                this.isAdjustFinish = true;
                return;
            }
            const isOverflow = await this.checkIsOverflow();
            isOverflow ? (end = this.viewContentLength) : (start = this.viewContentLength);
            // console.log(isOverflow, start, end);
            this.viewContentLength = Math.floor((start + end) / 2);
            this.$nextTick(() => {
                this.adjustContentLength(start, end);
            });
        },
        toggleShowAll() {
            this.viewContentLength = this.showAll ? this.foldViewContentLength : this.content.length;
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
    white-space: nowrap;
    cursor: pointer;
    font-weight: 400;
    color: #ff3a3a;
    font-size: 12px;
}

.content-box-copy {
    visibility: hidden;
    position: absolute;
}

.text {
    font-weight: 400;
    font-size: 12px;
    line-height: 17px;
    color: #999999;
}
</style>
