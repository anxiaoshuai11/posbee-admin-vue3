<template>
    <div class="easy-meal-range">
        <el-empty
            :style="`padding-top: 30px; box-sizing: border-box; height: calc(100vh - ${!currentScheme.id ? '220' : '290'}px)`"
            v-if="menuList.filter((menu) => menu.isShow).length == 0"
            :description="$t('tableNoData')"
        ></el-empty>
        <div style="width: 100%" v-else>
            <div class="menu-meal-box">
                <!-- 左侧部分 -->
                <div class="menu-box" ref="menubox" :style="`height: calc(100vh - ${!currentScheme.id ? '220' : '290'}px)`">
                    <!-- 菜单循环 -->
                    <div class="group-box" v-for="(item, index) in menuList" :key="index">
                        <AppCollapse>
                            <AppCollapseItem :isVisible.sync="item.collapse">
                                <template slot="header">
                                    <div class="menu">
                                        <div>
                                            <i class="el-icon-tickets" style="font-size: 20px"></i>
                                            {{ item.menuName }}
                                        </div>
                                        <i :class="item.collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" style="font-size: 20px"></i>
                                    </div>
                                </template>
                                <!-- 菜单分组循环 -->
                                <div
                                    class="menu-item"
                                    v-for="(menu, i) in item.groupList"
                                    :key="i"
                                    :ref="`menu${index}${i}Left`"
                                    @click="recordCurrentMenu(index, i)"
                                    :class="currentMenu == `menu${index}${i}` ? 'active' : ''"
                                    v-show="menu.isShow"
                                >
                                    <div>
                                        <el-checkbox
                                            v-show="currentScheme.id"
                                            style="margin-right: 5px"
                                            v-model="menu.isCheck"
                                            :true-label="1"
                                            :false-label="0"
                                            @change="(val) => menuChange(val, menu, item, true)"
                                        ></el-checkbox>
                                        {{ menu.groupName }}
                                    </div>
                                    <span class="gray-count">
                                        ({{ menu.mealList.filter((meal) => meal.specificationList.filter((spec) => spec.isCheck).length > 0).length }}/{{ menu.mealList.length }})
                                    </span>
                                </div>
                            </AppCollapseItem>
                        </AppCollapse>
                    </div>
                </div>
                <!-- 右侧部分 -->
                <div class="meal-box" ref="mealbox" :style="`height: calc(100vh - ${!currentScheme.id ? '220' : '290'}px);`">
                    <!-- 菜单分组循环 -->
                    <div class="group-box" v-for="(item, index) in menuList" :key="index" v-show="item.isShow">
                        <div class="menu">
                            <el-checkbox v-show="currentScheme.id" v-model="item.isCheck" :true-label="1" :false-label="0" @change="(val) => menuOutSideChange(val, item)">
                                <div style="font-size: 16px; font-weight: bold; color: #000">{{ item.menuName }}</div>
                            </el-checkbox>
                            <div v-show="!currentScheme.id" style="font-size: 16px; font-weight: bold; color: #000">
                                {{ item.menuName }}
                            </div>
                        </div>
                        <!-- 菜单循环 -->
                        <div v-for="(menu, i) in item.groupList" :key="i" :ref="`menu${index}${i}`" v-show="menu.isShow">
                            <div class="menu-item">
                                <el-checkbox class="checkbox" v-show="currentScheme.id" v-model="menu.isCheck" :true-label="1" :false-label="0" @change="(val) => menuChange(val, menu, item, true)">
                                    {{ menu.groupName }}
                                </el-checkbox>
                                <div v-show="!currentScheme.id">
                                    {{ menu.groupName }}
                                </div>
                                <TagItem :tagsList="menu.channelList" />
                            </div>
                            <!-- 餐品 -->
                            <div>
                                <div class="meal-item" v-for="(meal, mI) in menu.mealList" :key="mI" v-show="meal.isShow">
                                    <!-- 未配置餐品专属样式 -->
                                    <div class="justMeal2" v-show="!currentScheme.id">
                                        {{ meal.mealName }}
                                        <div class="d-flex" style="margin-left: 10px" v-show="meal.specificationList.length > 1">
                                            <div style="font-size: 12px; color: gray" v-for="(spec, specI) in meal.specificationList" :key="specI">
                                                {{ spec.specificationName }}
                                                <span style="margin-right: 5px" v-show="specI + 1 < meal.specificationList.length">/</span>
                                            </div>
                                        </div>
                                    </div>
                                    <!-- 正常情况下显示这个 -->
                                    <el-checkbox
                                        v-show="currentScheme.id"
                                        class="justMeal2"
                                        v-model="meal.isCheck"
                                        :true-label="1"
                                        :false-label="0"
                                        @change="(val) => mealChange(val, meal, menu, item, true)"
                                    >
                                        {{ meal.mealName }}
                                    </el-checkbox>

                                    <!-- 规格 -->
                                    <div
                                        class="spec-box"
                                        v-if="
                                            (meal.specificationList.length > 1 && currentScheme.id) ||
                                            (meal.specificationList.length == 1 && meal.specificationList[0].specificationName != '' && currentScheme.id)
                                        "
                                    >
                                        <div class="spec-item" v-for="(spec, speI) in meal.specificationList" :key="speI" v-show="spec.isShow">
                                            <el-checkbox class="justSpec" v-model="spec.isCheck" :true-label="1" :false-label="0" @change="(val) => mealSpecChange(val, spec, meal, menu, item, true)">
                                                {{ spec.specificationName }}
                                            </el-checkbox>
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
import { get_simple_meal_printer_range } from '@/api/modules/printer.js';
import modalSelect from './modalSelect';
import TagItem from './TagItem.vue';

export default {
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('printer', ['currentScheme', 'keyword'])
    },
    components: { modalSelect, TagItem },
    data() {
        return {
            visible: false,
            currentMenu: 'menu00',
            scrolling: false,
            menuList: []
        };
    },
    methods: {
        async reset() {
            this.currentMenu = 'menu00';
            this.menuList = [];
            await this.$store.dispatch('printer/clearAllDatas');
            this.getList();
        },
        // 替换isShow字段 搜索用
        updateIsShow(menuList, searchList) {
            for (let index = 0; index < menuList.length; index++) {
                menuList[index].isShow = searchList[index].isShow;
                if (menuList[index].hasOwnProperty('groupList')) {
                    this.updateIsShow(menuList[index].groupList, searchList[index].groupList);
                }
                if (menuList[index].hasOwnProperty('mealList')) {
                    this.updateIsShow(menuList[index].mealList, searchList[index].mealList);
                }
                if (menuList[index].hasOwnProperty('specificationList')) {
                    this.updateIsShow(menuList[index].specificationList, searchList[index].specificationList);
                }
            }
        },
        searchIt() {
            this.getList('search');
            this.currentMenu = 'menu00';
        },
        getList(type) {
            this.$emit('load', true, type ? '' : 'resetMeal');
            get_simple_meal_printer_range({
                merchantId: this.userInfo.merchantId,
                schemeId: this.currentScheme?.id,
                search: this.keyword
            })
                .then((res) => {
                    const data = new Uint8Array(res);
                    let msgpack = require('msgpack-lite');
                    let datas = msgpack.decode(data);
                    // console.log('服务端返回数据---> 简单模式 ---- 餐品🍦🍦🍦', datas);
                    if (type == 'search') {
                        // 处理查询的数组 把是否显示字段替换
                        this.updateIsShow(this.menuList, datas);
                    } else {
                        this.menuList = datas.map((item) => ({ ...item, collapse: true }));
                    }
                    this.$nextTick(() => {
                        this.$emit('load', false);
                    });
                })
                .finally(() => {
                    this.$emit('load', false, type ? '' : 'resetMeal');
                })
                .catch(() => {
                    this.$emit('load', false, type ? '' : 'resetMeal');
                });
        },
        getRepeatObj(meal, menu, item) {
            return {
                mealName: meal.mealName,
                groupName: menu.groupName,
                menuName: item.menuName
            };
        },
        // 左侧选中 右侧高亮并滚动对应位置
        recordCurrentMenu(GroupIndex, menuIndex) {
            if (this.currentMenu == `menu${GroupIndex}${menuIndex}`) return;
            this.currentMenu = `menu${GroupIndex}${menuIndex}`;
            // 打印范围标题高40 + 上下间距各20 （20 + 20） 头部高度50 = 40+40+50 = 130 + 吸顶高度误差60左右
            let offsetTop = this.$refs[`menu${GroupIndex}${menuIndex}`][0].offsetTop - 190;
            this.scrolling = true;
            this.$refs.mealbox.scrollTo({
                top: offsetTop
            });
        },
        // 餐品规格选择
        mealSpecChange(val, spec, meal, menu, item, mark) {
            // 向下管理
            if (meal.specificationList.length > 1 && mark) {
                this.$store.dispatch('printer/pushOrRemoveSimpleMeal', {
                    id: `${item.menuId}${menu.groupId}${meal.mealId}${spec.specificationId}`,
                    sort: meal.mealId,
                    isCheck: val,
                    specificationsName: spec.specificationName,
                    ...this.getRepeatObj(meal, menu, item)
                });
            }
        },
        // 餐品选择
        mealChange(val, meal, menu, item, mark) {
            if (mark) {
                this.$store.dispatch('printer/pushOrRemoveSimpleMeal', {
                    id: `${item.menuId}${menu.groupId}${meal.mealId}`,
                    sort: meal.mealId,
                    isCheck: val,
                    ...this.getRepeatObj(meal, menu, item)
                });
            }
            meal.specificationList?.map((spec) => {
                this.mealSpecChange(val, spec, meal, menu, item, spec.isCheck != val);
                if (spec.isCheck != val) this.$set(spec, 'isCheck', val);
            });
        },
        // 菜单分组选择
        menuChange(val, menu, item, mark) {
            // mark ：是否发生变动 才做记录
            if (mark) {
                this.$store.dispatch('printer/pushOrRemoveSimpleGroup', {
                    id: `${item.menuId}${menu.groupId}`,
                    isCheck: val,
                    groupName: menu.groupName,
                    menuName: item.menuName
                });
            }
            menu.mealList?.map(async (meal) => {
                this.mealChange(val, meal, menu, item, meal.isCheck != val);
                if (meal.isCheck != val) this.$set(meal, 'isCheck', val);
            });
        },
        // 菜单选择
        menuOutSideChange(val, item) {
            item.groupList?.map(async (menu) => {
                this.menuChange(val, menu, item, menu.isCheck != val);
                if (menu.isCheck != val) this.$set(menu, 'isCheck', val);
            });
        },
        // 保存
        submitFun() {
            // console.log('当前保存数据--->简单模式 ---- Meal餐品的🦀🦀🦀', this.menuList);
            var msgpack = require('msgpack-lite');
            var buffer = msgpack.encode({
                menuList: this.menuList,
                merchantId: this.userInfo.merchantId,
                schemeId: this.currentScheme?.id
            });
            return buffer;
        }
    }
};
</script>
<style lang="scss" scoped>
.easy-meal-range {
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
    .gray-count {
        font-weight: 400;
        color: #706f6f;
        flex-shrink: 0;
    }
    ::v-deep label {
        margin-bottom: 0 !important;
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
        transition: none !important;
        transform: none !important;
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
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
            }
            .menu-item {
                padding: 10px 20px;
                box-sizing: border-box;
                font-weight: 400;
                border-bottom: 1px solid #f5f5f5;
                display: flex;
                justify-content: space-between;
                cursor: pointer;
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
                background-color: #fff;
                position: sticky;
                top: 0;
                z-index: 99;
                width: 100%;
                height: 50px;
                justify-content: flex-start;
            }
            .menu-item {
                padding: 10px 0 10px 40px;
                background-color: #f5f5fa;
                flex-wrap: wrap;
                gap: 10px;
                position: sticky;
                top: 50px;
                z-index: 98;
                width: 100%;
                font-weight: 600;
                justify-content: flex-start;
                cursor: unset;
                .checkbox {
                    display: flex;
                    white-space: normal;
                }
                ::v-deep .el-checkbox__label {
                    font-size: 15px;
                    color: #000;
                    font-weight: bold;
                    white-space: normal;
                }
            }
            .meal-item {
                position: relative;
                border-bottom: #ededed 1px solid;
                ::v-deep .el-checkbox__label {
                    font-size: 15px;
                    color: #000;
                }
                .justMeal2 {
                    display: flex;
                    padding: 10px 0 10px 60px;
                    width: 100%;
                    white-space: normal;
                    ::v-deep .el-checkbox__label {
                        font-weight: 400;
                    }
                }
                .justSpec {
                    display: flex;
                    white-space: normal;
                }
                .spec-box {
                    padding-left: 80px;
                    display: flex;
                    padding: 10px 0;
                    position: relative;
                    width: 100%;
                    flex-wrap: wrap;
                    .spec-item {
                        margin-bottom: 10px;
                        width: calc(33% - 10px);
                        display: flex;
                        ::v-deep .el-checkbox__label {
                            font-size: 14px;
                            color: #333;
                            font-weight: 400;
                        }
                    }
                }
            }
        }
    }
}
</style>
