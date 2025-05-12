<template>
    <div class="easy-modifier-range">
        <el-empty
            :style="`padding-top: 30px; box-sizing: border-box; height: calc(100vh - ${!currentScheme.id ? '220' : '290'}px)`"
            v-if="menuList.filter((menu) => menu.isShow).length == 0"
            :description="$t('tableNoData')"
            v-loading="loading"
        ></el-empty>
        <div style="width: 100%" v-loading="loading" v-else>
            <div class="menu-meal-box">
                <!-- 左侧部分 -->
                <div class="menu-box" ref="menubox" :style="`height: calc(100vh - ${!currentScheme.id ? '220' : '290'}px)`">
                    <div class="group-box">
                        <!-- 加料组循环 -->
                        <div
                            class="menu-item"
                            v-for="(menu, i) in menuList"
                            :key="i"
                            :ref="`menu${i}Left`"
                            @click="recordCurrentMenu(i)"
                            :class="currentMenu == `menu${i}` ? 'active' : ''"
                            v-show="menu.isShow"
                        >
                            <el-checkbox
                                v-show="currentScheme.id"
                                style="margin-right: 5px"
                                v-model="menu.isCheck"
                                :true-label="1"
                                :false-label="0"
                                @change="(val) => menuChange(val, menu)"
                            ></el-checkbox>
                            {{ menu.materialName }} ({{ menu.optionList.length }})
                        </div>
                    </div>
                </div>
                <!-- 右侧部分 -->
                <div class="meal-box" ref="mealbox" :style="`height: calc(100vh - ${!currentScheme.id ? '220' : '290'}px)`">
                    <!--  -->
                    <div class="group-box">
                        <!-- 加料组循环 -->
                        <div v-for="(menu, i) in menuList" :key="i" :ref="`menu${i}`" v-show="menu.isShow">
                            <div class="menu-item" :class="currentMenu == `menu${i}` ? 'active' : ''">
                                <el-checkbox class="flexSpace" v-show="currentScheme.id" v-model="menu.isCheck" :true-label="1" :false-label="0" @change="(val) => menuChange(val, menu)">
                                    {{ menu.materialName }} ({{ menu.optionList.length }})
                                </el-checkbox>
                                <div v-show="!currentScheme.id">{{ menu.materialName }} ({{ menu.optionList.length }})</div>
                            </div>
                            <div>
                                <div class="meal-item">
                                    <!-- 加料项 -->
                                    <div class="spec-box">
                                        <div class="spec-item" v-for="(modifier, modifierI) in menu.optionList" :key="modifierI" v-show="modifier.isShow">
                                            <el-checkbox class="flexSpace" v-show="currentScheme.id" v-model="modifier.isCheck" :true-label="1" :false-label="0" @change="modifierChange">
                                                {{ modifier.optionName }}
                                            </el-checkbox>
                                            <div v-show="!currentScheme.id">{{ modifier.optionName }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { mapState } from 'vuex';
import { get_simple_modifier_printer_range } from '@/api/modules/printer.js';
import modalSelect from './modalSelect';

export default {
    components: { modalSelect },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('printer', ['currentScheme', 'keyword'])
    },
    data() {
        return {
            currentMenu: 'menu0',
            scrolling: false,
            menuList: [],
            loading: false
        };
    },
    methods: {
        reset() {
            this.currentMenu = 'menu0';
            this.menuList = [];
            this.$store.commit('printer/SET_OPERATE', false);
            this.getList();
        },
        // 替换isShow字段 搜索用
        updateIsShow(menuList, searchList) {
            for (let index = 0; index < menuList.length; index++) {
                menuList[index].isShow = searchList[index].isShow;
                if (menuList[index].hasOwnProperty('optionList')) {
                    this.updateIsShow(menuList[index].optionList, searchList[index].optionList);
                }
            }
        },
        // 外层调用搜索
        searchIt() {
            this.getList('search');
            this.currentMenu = 'menu0';
        },
        getList(type) {
            this.loading = true;
            get_simple_modifier_printer_range({
                merchantId: this.userInfo.merchantId,
                schemeId: this.currentScheme?.id,
                search: this.keyword
            })
                .then((res) => {
                    const data = new Uint8Array(res);
                    let msgpack = require('msgpack-lite');
                    let datas = msgpack.decode(data);
                    // console.log('服务端返回数据---> 简单模式 ---- 加料项🍦🍦🍦', datas);
                    if (type == 'search') {
                        // 处理查询的数组 把是否显示字段替换
                        this.updateIsShow(this.menuList, datas);
                    } else {
                        // 初始化数据
                        this.menuList = datas;
                    }
                    this.$nextTick(() => {
                        this.loading = false;
                    });
                })
                .finally(() => {
                    this.$emit('resetLoading');
                })
                .catch(() => {
                    this.loading = false;
                });
        },
        // 左侧选中 右侧高亮并滚动对应位置
        recordCurrentMenu(Index) {
            if (this.currentMenu == `menu${Index}`) return;
            this.currentMenu = `menu${Index}`;
            // 打印范围标题高40 + 上下间距各20 （20 + 20） 头部高度50 = 40+40+50 = 130
            let offsetTop = this.$refs[`menu${Index}`][0].offsetTop - 130;
            this.scrolling = true;
            this.$refs.mealbox.scrollTo({
                top: offsetTop
            });
        },
        // 右侧滚动到对应区域高亮左侧
        // onScroll() {
        //     // 左侧触发滚动
        //     if (this.scrolling) {
        //         // 打印范围标题高40 + 上下间距各20 （20 + 20） 头部高度50 = 40+40+50 = 130
        //         let offsetTop = this.$refs[this.currentMenu][0].offsetTop - 130;
        //         if (this.$refs.mealbox.scrollTop == offsetTop) {
        //             this.scrolling = false;
        //             return;
        //         }
        //     } else {
        //         const viewportTop = this.$refs.mealbox.offsetTop - 30;
        //         //  循环分组列表 用 for循环是因为return可以中断
        //         for (var Index = 0; Index < this.menuList.length; Index++) {
        //             const rect = this.$refs[`menu${Index}`][0].getBoundingClientRect();
        //             if (rect.top + rect.height > viewportTop) {
        //                 this.currentMenu = `menu${Index}`;
        //                 return;
        //             }
        //         }
        //     }
        // },
        // modifier选择
        modifierChange() {
            this.$store.commit('printer/SET_OPERATE', true);
        },
        // 分组选择
        menuChange(val, menu) {
            this.$store.commit('printer/SET_OPERATE', true);
            menu.optionList?.map((modifier) => {
                modifier.isCheck = val;
            });
        },
        // 保存
        submitFun() {
            // console.log('当前保存数据---> 简单模式 ---- Modifier🦀🦀🦀', this.menuList);
            var msgpack = require('msgpack-lite');
            var buffer = msgpack.encode({
                materialList: this.menuList,
                merchantId: this.userInfo.merchantId,
                schemeId: this.currentScheme?.id
            });
            return buffer;
        }
    }
};
</script>
<style lang="scss" scoped>
.easy-modifier-range {
    width: 100%;
    .header-box {
        height: 50px;
        background-color: #fff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        .title {
            font-size: 18px;
            font-weight: bold;
        }
        .search {
            width: 200px;
        }
    }
    .warning-text {
        cursor: pointer;
    }
    ::v-deep .el-collapse-item__wrap {
        transition: all 0s !important;
        animation: none !important;
    }
    ::v-deep .el-collapse-item__wrap:nth-last-of-type(1) {
        border-bottom: 0 !important;
    }
    ::v-deep label {
        margin-bottom: 0 !important;
    }
    ::v-deep .el-collapse-item__arrow {
        font-size: 20px;
    }
    ::v-deep .el-tabs__item.is-active {
        color: #7367f0 !important;
    }
    ::v-deep .el-tabs__active-bar {
        background-color: #7367f0 !important;
    }
    ::v-deep .el-checkbox__input.is-checked .el-checkbox__inner {
        background-color: #7367f0 !important;
        border-color: #7367f0 !important;
        transition: none !important;
        transform: none !important;
    }
    ::v-deep .el-tabs__item:hover {
        color: #7367f0 !important;
    }
    ::v-deep .el-checkbox__inner:hover {
        border-color: #7367f0 !important;
        transform: none !important;
    }
    ::v-deep .el-checkbox__input.is-focus .el-checkbox__inner {
        border-color: #7367f0 !important;
        transform: none !important;
    }
    ::v-deep .el-checkbox__inner {
        width: 18px;
        height: 18px;
    }
    ::v-deep .el-checkbox__inner::after {
        border: 2px solid #ffffff;
        border-top: 0;
        border-left: 0;
        left: 5px;
        top: 1px;
        height: 9px;
        width: 4px;
    }
    .check-text {
        font-size: 14px;
    }

    .flexSpace {
        display: flex;
        white-space: normal;
    }
    .menu-meal-box {
        width: 100%;
        background-color: #fff;
        display: flex;
        .menu-box {
            width: 20%;
            border-right: 1px solid #f5f5f5;
            flex-shrink: 0;
            overflow-y: scroll;
        }
        .group-box {
            .menu {
                padding: 10px 20px;
                box-sizing: border-box;
                background-color: #ededf0;
                font-size: 16px;
                font-weight: bold;
            }
            .menu-item {
                padding: 10px 20px;
                box-sizing: border-box;
                font-weight: 600;
                border-bottom: 1px solid #f5f5f5;
                .check-text {
                    font-size: 16px;
                }
            }
            .active {
                background-color: #dad8f8;
            }
        }
        .meal-box {
            width: 80%;
            overflow-y: scroll;
            overflow-x: hidden;
            .menu {
                background-color: unset;
            }
            .menu-item {
                padding-left: 40px;
                background-color: #f5f5fa;
                position: sticky;
                top: 0;
                z-index: 99;
                width: 100%;
                ::v-deep .el-checkbox__label {
                    font-size: 15px;
                    color: #000;
                    width: 100%;
                }
            }
            .meal-item {
                position: relative;
                ::v-deep .el-collapse-item__header {
                    background-color: #f5f5fa;
                    border-bottom: #fff 2px solid;
                    height: auto;
                    min-height: 48px;
                }
                ::v-deep .el-collapse-item__content {
                    padding-left: 60px;
                }
                ::v-deep .el-checkbox__label {
                    font-size: 15px;
                    font-weight: bold;
                    color: #000;
                }
                .checkbox {
                    position: absolute;
                    left: 60px;
                    top: 13px;
                    // max-width: calc(100% - 400px);
                    display: flex;
                }
                .spec-box {
                    padding-left: 80px;
                    display: flex;
                    padding: 10px 0;
                    position: relative;
                    width: 100%;
                    flex-wrap: wrap;
                    .spec-item {
                        width: calc(33% - 10px);
                        margin-bottom: 10px;
                        display: flex;
                        ::v-deep .el-checkbox__label {
                            font-size: 14px;
                            color: #333;
                            font-weight: 400;
                        }
                    }
                }
            }
            .active-meal-item {
                ::v-deep .el-collapse-item__header {
                    background-color: #fdf6ec;
                }
            }
        }
    }
}
</style>
