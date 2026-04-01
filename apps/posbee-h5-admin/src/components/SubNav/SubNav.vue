<template>
    <div class="navWrp">
        <!-- <div class="line"></div> 这个是干啥用的 -->
        <div class="contentWrp d-flex" :class="{ 'flex-column': direction === 'column', 'flex-row': direction === 'row' }">
            <div v-for="(obj, index) in menusArr" :key="index">
                <div v-if="!obj.children" class="d-flex" :class="{ 'align-items-center': direction === 'column' }" @click="changeMenuFun(obj)">
                    <div class="itemWrp" :class="obj.active ? 'item-active' : ''">{{ obj.label }}</div>
                    <div v-if="obj.children" class="ml-8">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 9L12 15L18 9" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </div>
                </div>
                <AppCollapse v-if="obj.children">
                    <AppCollapseItem isVisible @visible="visibleChange">
                        <template slot="header">
                            <div class="d-flex align-items-center">
                                <div class="itemWrp">{{ obj.label }}</div>
                                <div v-if="obj.children" class="ml-8 cursor-pointer user-select-none">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6 9L12 15L18 9" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                </div>
                            </div>
                        </template>
                        <div class="childrenWrp" :class="child.active ? 'item-active' : ''" :key="i" @click="childrenClickFun(obj, index, child)" v-for="(child, i) in obj.children">
                            {{ child.label }}
                        </div>
                    </AppCollapseItem>
                </AppCollapse>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
    props: {
        menus: {
            type: Array,
            default: () => []
        },
        //右侧容器的id，用于控制滚动
        scrollContainerId: {
            type: String,
            default: ''
        },
        positionId: {
            type: String,
            default: ''
        },
        //阈值
        thresholdValue: {
            type: [String, Number],
            default: 100
        },
        // row | column
        direction: {
            type: String,
            default: 'column'
        }
    },
    data() {
        return {
            menusArr: [],
            isClick: false,
            heightArr: []
        };
    },
    computed: {
        ...mapState('user', ['switchPermission']),
        ...mapState('app', ['windowHeight'])
    },
    // 组件挂载后添加监听事件
    mounted() {
        // 如果未提供容器id，监听window
        if (this.scrollContainerId === '') {
            this.getHeightArr();
            // 设置底部留白blankWrp的高度
            this.setBlankHeight();
            window.addEventListener('scroll', this.handleScroll, true);
        }
    },
    beforeDestroy() {
        if (this.scrollContainerId === '') {
            document.getElementsByClassName('app-content')[0].scrollTo({ top: 0 });
            window.removeEventListener('scroll', this.handleScroll, true);
        }
    },
    watch: {
        menus: {
            handler(newVal) {
                if (newVal.length) {
                    this.menusArr = newVal.map((item, index) => {
                        item.active = index === 0;
                        if (item.label.includes('wait') && !this.switchPermission.waitList) item.label = `${item.label}(unopened)`;
                        if (item.label.includes('pre') && !this.switchPermission.reservation) item.label = `${item.label}(unopened)`;
                        item.label = this.$t(`${item.label}`);
                        if (item.children?.length) {
                            item.children?.map((child) => {
                                child.active = false;
                                child.label = this.$t(`${child.label}`);
                                return child;
                            });
                        }
                        return item;
                    });
                }
            },
            immediate: true
        },
        positionId(newVal) {
            if (this.isClick) {
                return;
            }
            this.debounceFun(() => {
                this.menusArr = this.menusArr.map((item) => {
                    item.active = item.type === newVal;

                    if (!item.active && item.children?.length) {
                        item.children = item.children.map((child) => {
                            child.active = child.type === newVal;
                            return child;
                        });
                    }
                    return item;
                });
            }, 50)();
        },
        scrollContainerId: {
            handler(newVal) {
                this.$nextTick(() => {
                    //滚动list的容器
                    this.containerEle = document.getElementById(this.scrollContainerId);
                });
            },
            immediate: true
        },
        //监听window高度变化，更改留白高度
        windowHeight(newVal) {
            this.setBlankHeight();
        }
    },
    methods: {
        getHeightArr() {
            let contentHeight = 0;
            let arr = [];
            this.menusArr.forEach((item) => {
                let contentItem = document.getElementById(item.type);
                arr.push({
                    min: contentHeight,
                    max: (contentHeight += contentItem.clientHeight)
                });
            });
            this.heightArr = arr;
        },
        changeMenuFun(obj) {
            this.isClick = true;
            //滚动list的容器
            this.menusArr = this.menusArr.map((item, index) => {
                item.active = item.type === obj.type;

                item.children?.map((child) => {
                    child.active = false;
                    return child;
                });
                if (item.type === obj.type) {
                    let ele = document.getElementById(obj.type);
                    // 判断是否有容器
                    if (ele && this.containerEle) {
                        ele && this.containerEle.scrollTo({ top: ele.offsetTop - Number(this.thresholdValue), behavior: 'smooth' });
                    } else {
                        const appContent = document.getElementsByClassName('app-content')[0];
                        ele &&
                            appContent.scrollTo({
                                top: index === 0 ? 0 : ele.offsetTop,
                                behavior: 'smooth'
                            });
                    }
                    setTimeout(() => {
                        this.isClick = false;
                    }, 500);
                }
                return item;
            });
        },
        setBlankHeight() {
            const appContent = document.getElementsByClassName('app-content')[0];
            // 获取最后一个menus的id
            const lastMenu = this.menusArr[this.menusArr.length - 1].type;
            const ele = document.getElementById(lastMenu);
            document.getElementById('blankWrp').style.height = `${appContent.clientHeight - ele.clientHeight - 122}px`;
        },
        // 我这里监听的是侧边的滚动条
        handleScroll(e) {
            // 滚动时，距离顶部的距离
            let scrollTop = document.documentElement.scrollTop || document.body.scrollTop || e.target.scrollTop;
            // 找出符合要求的div，并高亮
            let index = this.heightArr.findIndex((height) => scrollTop + 100 >= height.min && scrollTop + 100 < height.max);
            if (!this.isClick && index !== -1) {
                this.menusArr = this.menusArr.map((item) => {
                    item.active = false;
                    return item;
                });
                this.menusArr[index].active = true;
            }
        },
        //回到顶部
        toPageTopFun() {
            let containerEle = document.getElementById(this.scrollContainerId);
            containerEle.scrollTo({ top: 0, behavior: 'smooth' });
        },
        //滚动到指定的节点type为对应节点的id
        toPageNodeFun(type) {
            let ele = document.getElementById(type);
            ele &&
                this.containerEle.scrollTo({
                    top: ele.offsetTop - Number(this.thresholdValue),
                    behavior: 'smooth'
                });
        },
        visibleChange() {},
        childrenClickFun(obj, index, child) {
            this.isClick = true;

            this.menusArr = this.menusArr.map((item) => {
                item.active = false;
                return item;
            });

            obj.children = obj.children.map((item) => {
                item.active = item.type === child.type;
                if (item.type === child.type) {
                    let ele = document.getElementById(child.type);
                    ele &&
                        this.containerEle.scrollTo({
                            top: ele.offsetTop - Number(this.thresholdValue),
                            behavior: 'smooth'
                        });

                    setTimeout(() => {
                        this.isClick = false;
                    }, 500);
                }
                return item;
            });
            this.$set(this.menusArr, index, obj);
        }
    }
};
</script>

<style lang="scss" scoped>
.navWrp {
    display: flex;
    height: fit-content;
    justify-content: flex-start;

    .contentWrp {
        height: fit-content;
        padding-left: 20px;
        box-sizing: border-box;
        border-left: 1px solid #e6e6e6;
        .itemWrp {
            /*height: 32px;*/
            padding: 16px 0;
            font-weight: 400;
            font-size: 16px;
            line-height: 24px;
            color: #333333;
            cursor: pointer;
            position: relative;
            white-space: pre-wrap;
            word-wrap: break-word;
            overflow-wrap: break-word;
        }

        .childrenWrp {
            padding: 16px 0 16px 12px;
            font-weight: 400;
            line-height: 24px;
            cursor: pointer;
            position: relative;
            color: #666666;
        }
        .item-active {
            color: #695aff;
            font-weight: bold;
        }

        &.flex-column {
            min-width: 164px;
            .item-active {
                &::before {
                    content: '';
                    display: block;
                    width: 2px;
                    height: 52px;
                    background-color: #695aff;
                    position: absolute;
                    top: 0;
                    left: -22px;
                }
            }
        }
        &.flex-row {
            justify-content: flex-start;
            border-left: 0 none;
            gap: 20px;
            > div {
                min-width: 80px;
                display: flex;
                > div {
                    display: flex;
                    > div {
                        display: flex;
                        align-items: center;
                    }
                }
            }
            .item-active {
                &::before {
                    content: '';
                    display: block;
                    width: 100%;
                    height: 2px;
                    background-color: #695aff;
                    position: absolute;
                    bottom: 0;
                    left: 0;
                }
            }
        }
    }
}
</style>
