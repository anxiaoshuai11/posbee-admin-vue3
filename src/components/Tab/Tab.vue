<template>
    <div>
        <b-row class="m-0 tabWrp pb-12 pt-20 px-sm-0" :class="removePaddingXClass">
            <b-col :lg="$slots.right ? '8' : '12'" :md="$slots.right ? '9' : 12" sm="12" class="d-flex pr-0 pl-xs-0" :class="removePaddingXClass">
                <div
                    ref="tab"
                    class="tab mx-8 px-20 px-xs-12 px-md-12 px-sm-8 cursor-pointer user-select-none color666 font-medium-2 d-flex align-items-md-end"
                    @click="tabChange(i)"
                    v-for="(item, i) in tabArr"
                    :key="i"
                >
                    <span :class="item.active ? 'tab-active' : ''">{{ item.text }}</span>
                    <div class="line-active" :style="`width: ${item.width}px;`" v-if="item.active"></div>
                </div>
            </b-col>
            <b-col v-if="$slots.right && pc" lg="4" md="3" sm="0" class="d-flex justify-content-end mt-md-20 flex-nowrap align-items-md-end pl-0" :class="removePaddingXClass">
                <slot name="right"></slot>
            </b-col>
        </b-row>
        <div v-if="mobile" class="mobile-slot-box">
            <slot name="right"></slot>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';
export default {
    props: {
        tabArr: {
            type: Array,
            default: () => []
        },
        //默认选中的索引
        activeIndex: {
            type: [String, Number],
            default: 0
        },
        //去除tab两侧的padding
        removePaddingX: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {};
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        removePaddingXClass() {
            return this.removePaddingX ? 'px-0' : '';
        },
        mobile() {
            return this.currentBreakPoint == 'xs';
        },
        pc() {
            return this.currentBreakPoint == 'sm' || this.currentBreakPoint == 'md' || this.currentBreakPoint == 'lg' || this.currentBreakPoint == 'xl';
        }
    },
    watch: {
        activeIndex(newVal) {
            this.$nextTick(() => {
                this.tabChange(newVal);
            });
        }
    },
    mounted() {
        let nodeArr = this.$refs['tab'];
        let arr = this.tabArr.map((item, index) => {
            item.width = nodeArr[index].offsetWidth;
            return item;
        });
        this.$emit('update:tabArr', arr);
        this.tabChange(this.activeIndex);
    },
    methods: {
        tabChange(i) {
            this.$emit(
                'update:tabArr',
                this.tabArr.map((item, index) => {
                    item.active = index === i;
                    return item;
                })
            );
            this.$emit('update:activeIndex', i);
        }
    }
};
</script>

<style lang="scss" scoped>
.tabWrp {
    width: inherit;
    border-bottom: 1px solid #e6e6e6;
    box-sizing: border-box;
    padding-left: 18px;
    padding-right: 18px;
    overflow-x: auto;
    overflow-y: hidden;
}

.tab {
    /*min-width: 80px;*/
    text-align: center;
    position: relative;
}

.tab-active {
    color: #695aff;
}

.line-active {
    /*min-width: 80px;*/
    height: 2px;
    background-color: #695aff;
    position: absolute;
    bottom: -13px;
    left: 0;
}

@media screen and (max-width: 576px) {
    .tabWrp {
        padding-left: 0;
        padding-right: 0;
    }
    .mobile-slot-box {
        padding: 20px 10px;
        border-bottom: 1px solid #ebebeb;
    }
}
</style>
