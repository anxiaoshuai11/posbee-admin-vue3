<template>
    <div class="pint-range">
        <div class="header-box">
            <div class="title">{{ $t('mealList') }}</div>
            <div class="d-flex align-items-center">
                <b-form-input v-model.lazy="inputValue" class="search" :placeholder="$t('mealMoidifierSearch')" @keyup.enter.native="searchIt" />
                <modalSelect class="ml-20" />
            </div>
        </div>

        <el-empty
            v-loading="loading"
            style="padding-top: 30px; box-sizing: border-box; height: calc(100vh - 290px)"
            v-if="menuList.filter((menu) => menu.isShow).length == 0"
            :description="$t('tableNoData')"
        ></el-empty>
        <div style="width: 100%" v-loading="loading" v-else>
            <div @click="getLightItems" v-if="countObj.mealCount > 0 || countObj.modifierCount > 0">
                <el-alert
                    v-show="countObj.mealCount > 0 && countObj.modifierCount == 0"
                    class="warning-text"
                    :title="isLightShow ? langReplace($t('printRangePageUnLightTip1'), String(countObj.mealCount)) : langReplace($t('printRangePageTip1'), String(countObj.mealCount))"
                    type="warning"
                    :closable="false"
                ></el-alert>
                <el-alert
                    v-show="countObj.modifierCount > 0 && countObj.mealCount == 0"
                    class="warning-text"
                    :title="isLightShow ? langReplace($t('printRangePageUnLightTip2'), String(countObj.modifierCount)) : langReplace($t('printRangePageTip2'), String(countObj.modifierCount))"
                    type="warning"
                    :closable="false"
                ></el-alert>
                <el-alert
                    v-show="countObj.mealCount > 0 && countObj.modifierCount > 0"
                    class="warning-text"
                    :title="
                        isLightShow
                            ? langReplace($t('printRangePageUnLightTip'), [String(countObj.mealCount), String(countObj.modifierCount)])
                            : langReplace($t('printRangePageTip'), [String(countObj.mealCount), String(countObj.modifierCount)])
                    "
                    type="warning"
                    :closable="false"
                ></el-alert>
            </div>
            <div class="menu-meal-box">
                <!-- 左侧部分 -->
                <div class="menu-box" ref="menubox" :style="!countObj.mealCount && !countObj.modifierCount ? `height: calc(100vh - 290px);` : ''">
                    <!-- 菜单循环 -->
                    <div class="group-box" v-for="(item, index) in menuList" :key="index">
                        <AppCollapse>
                            <AppCollapseItem :isVisible.sync="item.collapse">
                                <template slot="header">
                                    <div class="menu">
                                        <!-- <el-checkbox style="margin-right: 5px" :true-label="1" :false-label="0" @change="(val) => groupChange(val, item)"></el-checkbox> -->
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
                                    <el-checkbox style="margin-right: 5px" v-model="menu.isCheck" :true-label="1" :false-label="0" @change="(val) => menuChange(val, menu)"></el-checkbox>
                                    {{ menu.groupName }}
                                    <span class="gray-count">({{ menu.mealList.length }})</span>
                                </div>
                            </AppCollapseItem>
                        </AppCollapse>
                    </div>
                </div>
                <!-- 右侧部分 -->
                <div class="meal-box" ref="mealbox" :style="!countObj.mealCount && !countObj.modifierCount ? `height: calc(100vh - 290px);` : ''">
                    <!-- 菜单分组循环 -->
                    <div class="group-box" v-for="(item, index) in menuList" :key="index" v-show="item.isShow">
                        <div class="menu">
                            <i class="el-icon-tickets" style="font-size: 20px"></i>
                            {{ item.menuName }}
                        </div>
                        <!-- 菜单循环 -->
                        <div v-for="(menu, i) in item.groupList" :key="i" :ref="`menu${index}${i}`" v-show="menu.isShow">
                            <div class="menu-item d-flex">
                                <el-checkbox class="flexSpace" v-model="menu.isCheck" :true-label="1" :false-label="0" @change="(val) => menuChange(val, menu)">
                                    {{ menu.groupName }}
                                    <span class="gray-count">({{ menu.mealList.length }})</span>
                                </el-checkbox>
                                <TagItem :tagsList="menu.channelList" />
                            </div>
                            <!-------- 餐品循环 -------->
                            <!-- 不需要折叠展开层 单规格餐品且没有口味加料  -->
                            <div>
                                <div class="meal-item" v-for="(meal, mI) in menu.mealList" :key="mI" v-show="meal.isShow">
                                    <el-checkbox
                                        v-show="meal.specificationList.length == 1 && !meal.specificationList[0].materialList.length"
                                        :class="
                                            (mealIdList.includes(meal.mealId) &&
                                                !meal.isCheck &&
                                                isLightShow &&
                                                meal.specificationList.length == 1 &&
                                                !meal.specificationList[0].materialList.length) ||
                                            (meal.isLight && isLightShow)
                                                ? 'flexSpace justMeal2 light-bg'
                                                : 'flexSpace justMeal2'
                                        "
                                        v-model="meal.isCheck"
                                        :true-label="1"
                                        :false-label="0"
                                        @change="(val) => mealChange(val, meal)"
                                    >
                                        {{ meal.mealName }}
                                    </el-checkbox>
                                </div>
                            </div>
                            <!-- 需要展开层 多规格餐品/单规格有口味加料 只有单规格需要走固定餐品高亮判断 -->
                            <div>
                                <AppCollapse v-model="mealOpenList" @change="openModifierCollapse(menu)">
                                    <div
                                        class="meal-item"
                                        v-for="(meal, mI) in menu.mealList"
                                        :key="mI"
                                        :class="
                                            (mealIdList.includes(meal.mealId) && !meal.isCheck && isLightShow && meal.specificationList.length == 1) || (meal.isLight && isLightShow)
                                                ? 'active-meal-item'
                                                : ''
                                        "
                                        v-show="meal.isShow"
                                    >
                                        <!-- :indeterminate="getPartChoose(meal)" -->

                                        <!-- 需要展开的 -->
                                        <AppCollapseItem
                                            v-show="!(meal.specificationList.length == 1 && !meal.specificationList[0].materialList.length)"
                                            class="spec-modifier"
                                            :class="meal.specificationList.length == 1 ? 'single-spec' : ''"
                                            :name="meal.mealId"
                                            :isVisible.sync="meal.collapse"
                                        >
                                            <template slot="header">
                                                <!-- 显示条件是服务端返回的餐品id组 或者 规格引导至餐品的 2种情况 -->
                                                <div
                                                    class="collapse-meal"
                                                    :class="
                                                        (mealIdList.includes(meal.mealId) && !meal.isCheck && isLightShow && meal.specificationList.length == 1) || (meal.isLight && isLightShow)
                                                            ? 'light-bg'
                                                            : ''
                                                    "
                                                >
                                                    <div class="justMeal">
                                                        <el-checkbox
                                                            @click.native.stop
                                                            class="flexSpace"
                                                            v-model="meal.isCheck"
                                                            :true-label="1"
                                                            :false-label="0"
                                                            @change="(val) => mealChange(val, meal)"
                                                        ></el-checkbox>
                                                        {{ meal.mealName }}
                                                    </div>
                                                    <i :class="meal.collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" style="font-size: 20px"></i>
                                                </div>
                                            </template>
                                            <!-- 规格 -->
                                            <el-tabs class="spec-box" v-if="meal.collapse" :value="`spec${meal.specificationList[0].specificationId}`">
                                                <el-tab-pane lazy v-for="spec in meal.specificationList" :name="`spec${spec.specificationId}`" :key="spec.specificationId" v-show="spec.isShow">
                                                    <template slot="label">
                                                        <div class="spec-tab-box" :class="spec.isLight && isLightShow ? 'light-bg' : ''">
                                                            <el-checkbox v-model="spec.isCheck" :true-label="1" :false-label="0" @change="(val) => mealSpecChange(val, spec, meal)"></el-checkbox>
                                                            <span class="check-text">{{ spec.specificationName }}</span>
                                                        </div>
                                                    </template>
                                                    <div class="modifier-group">
                                                        <!-- 口味加料组循环   -->
                                                        <AppCollapse>
                                                            <div class="modifier-group-item" v-for="(modifierGroup, mdgI) in spec.materialList" :key="mdgI" v-show="modifierGroup.isShow">
                                                                <AppCollapseItem :isVisible.sync="modifierGroup.collapse">
                                                                    <!-- modifier -->
                                                                    <tempalte slot="header">
                                                                        <div class="modifier-group-title" :class="modifierGroup.isLight && isLightShow ? 'light-bg' : ''">
                                                                            <div class="d-flex">
                                                                                <el-checkbox
                                                                                    style="padding-right: 10px"
                                                                                    v-model="modifierGroup.isCheck"
                                                                                    :true-label="1"
                                                                                    :false-label="0"
                                                                                    @click.native.stop
                                                                                    @change="(val) => modifierGroupChange(val, modifierGroup, spec, meal)"
                                                                                ></el-checkbox>
                                                                                {{ modifierGroup.materialName }}
                                                                            </div>
                                                                            <i :class="modifierGroup.collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" style="font-size: 20px"></i>
                                                                        </div>
                                                                    </tempalte>
                                                                    <div class="modifier-box">
                                                                        <div
                                                                            class="modifier-item"
                                                                            v-for="(modifier, mdI) in modifierGroup.optionList"
                                                                            :key="mdI"
                                                                            :class="modifier.isLight && isLightShow ? 'active-modifier-item' : ''"
                                                                            v-show="modifier.isShow"
                                                                        >
                                                                            <el-checkbox
                                                                                v-model="modifier.isCheck"
                                                                                :true-label="1"
                                                                                :false-label="0"
                                                                                @change="(val) => modifierChange(val, modifier, modifierGroup, spec, meal)"
                                                                            >
                                                                                {{ modifier.optionName }}
                                                                            </el-checkbox>
                                                                        </div>
                                                                    </div>
                                                                </AppCollapseItem>
                                                            </div>
                                                        </AppCollapse>
                                                    </div>
                                                </el-tab-pane>
                                            </el-tabs>
                                        </AppCollapseItem>
                                    </div>
                                </AppCollapse>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="footer-box">
            <b-button variant="outline-primary" @click="reset">{{ $t('reset') }}</b-button>
            <SubmitButton class="ml-20" :loading="submitLoading" :text="$t('save')" @click="submitFun" />
        </div>
    </div>
</template>
<script>
import { print_range_search, save_print_range, get_complex_printer_status } from '@/api/modules/printer.js';
import modalSelect from './modalSelect';
import { mapState } from 'vuex';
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
            defaultVisible: true,
            menuList: [],
            inputValue: '',
            // isIndeterminate: true, // 部分选中
            loading: false,
            isLightShow: false,
            submitLoading: false,
            mealOpenList: [],
            countObj: { mealCount: 0, modifierCount: 0 },
            mealIdList: [], // 服务端返回的需要高亮的餐品id数组
            defaultIds: [], // 服务端返回的初始需要高亮的口味加料及其所有父级id数组
            specIdList: [] // 服务端返回的需要高亮的规格id数组
        };
    },
    methods: {
        reset() {
            this.inputValue = '';
            this.$store.commit('printer/SET_KEYWORD', this.inputValue);
            this.currentMenu = 'menu00';
            this.mealOpenList = [];
            this.isLightShow = false;
            this.$store.commit('printer/SET_OPERATE', false);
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
                if (menuList[index].hasOwnProperty('materialList')) {
                    this.updateIsShow(menuList[index].materialList, searchList[index].materialList);
                }
                if (menuList[index].hasOwnProperty('optionList')) {
                    this.updateIsShow(menuList[index].optionList, searchList[index].optionList);
                }
            }
        },
        searchIt() {
            this.$store.commit('printer/SET_KEYWORD', this.inputValue);
            this.getList('search');
            this.currentMenu = 'menu00';
            this.mealOpenList = [];
            this.isLightShow = false;
        },
        getList(type) {
            this.loading = true;
            print_range_search({
                merchantId: this.userInfo.merchantId,
                schemeId: this.currentScheme?.id,
                search: this.keyword
            })
                .then((res) => {
                    const data = new Uint8Array(res);
                    let msgpack = require('msgpack-lite');
                    let datas = msgpack.decode(data);
                    // console.log('取服务端返回的数据（复杂模式）--->🍦🍦🍦', datas);
                    if (type == 'search' && this.menuList.length > 0) {
                        // 处理查询的数组 把是否显示字段替换
                        this.updateIsShow(this.menuList, datas.rangeList);
                    } else {
                        // 初始化数据
                        this.menuList = this.dealLightData(datas.rangeList, datas.specIdList, datas.optionIdList);
                    }
                    this.$nextTick(() => {
                        this.loading = false;
                    });
                    this.countObj = {
                        mealCount: datas.mealIdList.length,
                        modifierCount: datas.optionIdList.length
                    };
                    this.mealIdList = datas.mealIdList;
                    this.specIdList = datas.specIdList;
                })
                .catch(() => {
                    this.loading = false;
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        },
        // 处理高亮 初始化赋值属性
        dealLightData(list, specIdList, modifierList) {
            list.forEach((menu) => {
                // 测试用
                menu.collapse = true;
                menu.groupList.forEach((group) => {
                    group.mealList.forEach((meal) => {
                        meal.isLight = 0;
                        meal.collapse = false;
                        meal.specificationList.forEach((spec) => {
                            spec.isLight = 0;
                            // 规格往上控制高亮
                            if (specIdList.includes(spec.specificationId)) {
                                spec.isLight = 1;
                                meal.isLight = 1;
                                this.defaultIds.push(spec.specificationId);
                                this.defaultIds.push(meal.mealId);
                            }
                            spec.materialList.forEach((modifierGroup) => {
                                modifierGroup.collapse = true;
                                modifierGroup.isLight = 0;
                                modifierGroup.optionList.forEach((modifier) => {
                                    modifier.isLight = 0;
                                    if (modifierList.includes(modifier.optionId)) {
                                        modifier.isLight = 1;
                                        modifierGroup.isLight = 1;
                                        spec.isLight = 1;
                                        meal.isLight = 1;
                                        // 记录服务端初始返回所有需要高亮的id数组
                                        this.defaultIds.push(modifier.optionId);
                                        this.defaultIds.push(modifierGroup.materialId);
                                        this.defaultIds.push(spec.specificationId);
                                        this.defaultIds.push(meal.mealId);
                                    }
                                });
                            });
                        });
                    });
                });
            });
            // 去重
            this.defaultIds = [...new Set(this.defaultIds)];
            return list;
        },
        // 左侧选中 右侧高亮并滚动对应位置
        recordCurrentMenu(GroupIndex, menuIndex) {
            if (this.currentMenu == `menu${GroupIndex}${menuIndex}`) return;
            this.currentMenu = `menu${GroupIndex}${menuIndex}`;
            // 打印范围标题高40 + 上下间距各20 （20 + 20） 头部高度50 = 40+40+50 = 130 + 吸顶高度误差60左右
            let offsetTop = this.$refs[`menu${GroupIndex}${menuIndex}`][0].offsetTop - 190;
            if (this.countObj.mealCount > 0 || this.countObj.modifierCount > 0) {
                offsetTop = offsetTop - 37;
            }
            this.scrolling = true;
            this.$refs.mealbox.scrollTo({
                top: offsetTop
            });
        },
        // modifier选择
        modifierChange(val, modifier, modifierGroup, spec, meal) {
            this.$store.commit('printer/SET_OPERATE', true);
            // 是服务端返回的需要高亮的数组 再进行高亮处理
            if (this.defaultIds.includes(modifier.optionId)) {
                modifier.isLight = val ? 0 : 1;
                // 判断是否全部不亮 修改加料组状态
                const isCheckList = modifierGroup.optionList.filter((item) => item.isLight == 0);
                modifierGroup.isLight = Boolean(isCheckList.length === modifierGroup.optionList.length) ? 0 : 1;
                //  判断是否加料组全部不亮 修改规格状态
                const isSpecCheckList = spec.materialList.filter((item) => item.isLight == 0);
                spec.isLight = Boolean(isSpecCheckList.length === spec.materialList.length) ? 0 : 1;
                //  判断是否所有规格全部不亮 修改餐品状态
                const isMealCheckList = meal.specificationList.filter((item) => item.isLight == 0);
                meal.isLight = Boolean(isMealCheckList.length === meal.specificationList.length) ? 0 : 1;
            }
        },
        // modifier分组选择
        modifierGroupChange(val, modifierGroup, spec, meal) {
            this.$store.commit('printer/SET_OPERATE', true);
            modifierGroup.optionList?.map((modifier) => {
                modifier.isCheck = val;
                if (this.defaultIds.includes(modifierGroup.materialId)) {
                    this.modifierChange(val, modifier, modifierGroup, spec, meal);
                }
            });
        },
        // 餐品规格选择
        mealSpecChange(val, spec, meal) {
            this.$store.commit('printer/SET_OPERATE', true);
            // 向下管理
            spec.materialList?.map((modifierGroup) => {
                modifierGroup.isCheck = val;
                this.modifierGroupChange(val, modifierGroup, spec, meal);
            });
            // this.isIndeterminate = true;
            // 向上管理 主动选择规格时 需要与餐品同步状态
            // if (meal) {
            //     const isCheckList = meal.specificationList.filter((item) => item.isCheck);
            //     meal.isCheck = Boolean(isCheckList.length === meal.specificationList.length) ? 1 : 0;
            // }
            // 修改自身高亮状态 及 餐品是否高亮
            if (this.defaultIds.includes(spec.specificationId)) {
                spec.isLight = val ? 0 : 1;
                // 是否全不亮
                const isCheckList = meal.specificationList.filter((item) => item.isLight == 0);
                meal.isLight = Boolean(isCheckList.length === meal.specificationList.length) ? 0 : 1;
            }
        },
        // 餐品部分选择显示
        // getPartChoose(meal) {
        //     if (this.isIndeterminate) {
        //         const isCheckList = meal.specificationList.filter((item) => item.isCheck);
        //         return Boolean(isCheckList.length < meal.specificationList.length && isCheckList.length != 0);
        //     }
        //     return this.isIndeterminate;
        // },
        // 餐品选择
        mealChange(val, meal) {
            this.$store.commit('printer/SET_OPERATE', true);
            // 餐品选择时 需要把部分选中置为false
            // this.isIndeterminate = false;
            meal.specificationList?.map((spec) => {
                spec.isCheck = val;
                this.mealSpecChange(val, spec, meal);
            });
        },
        // 菜单选择
        menuChange(val, menu) {
            this.$store.commit('printer/SET_OPERATE', true);
            menu.mealList?.map((meal) => {
                meal.isCheck = val;
                this.mealChange(val, meal);
            });
        },
        // 分组选择
        // groupChange(val, group) {
        //     group.groupList?.map((menu) => {
        //         menu.isCheck = val;
        //         this.menuChange(val, menu);
        //     });
        // },
        // 默认展开所有modifier
        openCollapse(spec) {
            return spec.materialList?.map((item) => item.materialId);
        },
        // 获取高亮List
        getLightItems() {
            // if (this.isLightShow) {
            //     this.$message.success(this.$t('closeUnsetPrintSchemeTip'));
            // } else {
            //     this.$message.success(this.$t('openUnsetPrintSchemeTip'));
            // }
            this.isLightShow = !this.isLightShow;
        },
        // 点击时才打开对应的项
        openModifierCollapse(menu) {
            menu.mealList?.map((meal) => {
                if (this.mealOpenList.includes(meal.mealId)) {
                    meal.open = 1;
                }
            });
        },
        // 保存
        submitFun() {
            // console.log('当前保存数据---> 复杂模式 --- 🦀🦀🦀', this.menuList);
            this.submitLoading = true;
            var msgpack = require('msgpack-lite');
            var buffer = msgpack.encode({
                menuList: this.menuList,
                merchantId: this.userInfo.merchantId,
                schemeId: this.currentScheme?.id
            });
            save_print_range(buffer)
                .then(() => {
                    // 轮循查结果
                    this.getResult(() => {
                        this.$store.commit('printer/SET_OPERATE', false);
                        this.$message.success('successful');
                        this.$store.dispatch('printer/getPrinterSchemeList').then(() => {
                            this.reset();
                        });
                    });
                })
                .catch(() => {
                    this.submitLoading = false;
                });
        },
        // 查结果
        getResult(Function) {
            get_complex_printer_status(this.userInfo.merchantId)
                .then((data) => {
                    if (data) {
                        Function();
                    } else {
                        this.getResult(Function);
                    }
                })
                .catch(() => {
                    this.submitLoading = false;
                });
        }
    }
};
</script>
<style lang="scss" scoped>
.pint-range {
    width: 100%;
    .header-box {
        height: 50px;
        background-color: #fff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        border-bottom: 1px solid #ededed;
        .title {
            font-size: 18px;
            font-weight: bold;
        }
        .search {
            width: 220px;
        }
    }
    .warning-text {
        cursor: pointer;
    }
    .gray-count {
        font-weight: 400;
        color: #706f6f;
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
    ::v-deep .el-checkbox__label {
        color: #000;
        font-weight: 400;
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
            height: calc(100vh - 290px - 37px);
            overflow-y: scroll;

            // ::v-deep .el-checkbox {
            //     white-space: normal;
            //     display: flex;
            // }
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
                flex-wrap: wrap;
                gap: 5px;
                background-color: #fff;
                cursor: pointer;
                ::v-deep .el-checkbox__label {
                    font-weight: bold;
                }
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
            height: calc(100vh - 290px - 37px);
            overflow-y: scroll;
            overflow-x: hidden;
            .menu {
                background-color: #fff;
                position: sticky;
                top: 0;
                z-index: 99;
                width: 100%;
                justify-content: flex-start;
                height: 50px;
                font-size: 15px;
            }
            .menu-item {
                padding-left: 40px;
                position: sticky;
                top: 50px;
                z-index: 98;
                width: 100%;
                font-weight: 600;
                background-color: #f5f5fa;
                font-weight: bold;
                cursor: unset;
            }
            .meal-item {
                position: relative;
                background-color: #fff;
                .collapse-meal {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 10px 10px 60px;
                    cursor: pointer;
                    .justMeal {
                        display: flex;
                        gap: 10px;
                    }
                }
                .justMeal2 {
                    display: flex;
                    padding: 10px 0 10px 60px;
                    margin-bottom: 0;
                    // background-color: #f5f5fa;
                    // border-bottom: #fff 1px solid;
                }
                .rightShow {
                    position: absolute;
                    right: 35px;
                    color: #999;
                }
                .spec-tab-box {
                    display: flex;
                    align-items: center;
                    padding: 0 10px;
                    box-sizing: border-box;
                    border-radius: 5px;
                    height: calc(100% - 2px);
                    .check-text {
                        margin-left: 10px;
                    }
                }
                .spec-modifier {
                    ::v-deep .el-tabs__nav-wrap::after {
                        background-color: unset;
                    }
                    ::v-deep .el-tabs__header {
                        padding-left: 20px;
                        margin: 0;
                    }
                }
                .spec-box {
                    padding-left: 60px;
                    padding-bottom: 10px;
                }
                .modifier-group {
                    ::v-deep .el-tabs__item.is-active {
                        color: #409eff !important;
                    }
                    ::v-deep .el-checkbox__input.is-checked .el-checkbox__inner {
                        background-color: #409eff !important;
                        border-color: #409eff !important;
                    }
                    ::v-deep .el-tabs__item:hover {
                        color: #000 !important;
                    }
                    ::v-deep .el-checkbox__inner:hover {
                        border-color: #409eff !important;
                    }
                    ::v-deep .el-checkbox__input.is-focus .el-checkbox__inner {
                        border-color: #409eff !important;
                    }
                    ::v-deep .el-checkbox__input.is-checked + .el-checkbox__label {
                        color: #000 !important;
                    }
                }
                .single-spec {
                    ::v-deep .el-tabs__header {
                        display: none;
                    }
                }
                .modifier-group-item {
                    .modifier-group-title {
                        display: flex;
                        gap: 10px;
                        padding: 10px;
                        padding-left: 0px;
                        justify-content: space-between;
                        cursor: pointer;
                        padding-left: 30px;
                    }
                    .modifier-box {
                        display: flex;
                        flex-wrap: wrap;
                        margin-top: 8px;
                        padding-left: 50px;
                        .modifier-item {
                            padding: 8px;
                            box-sizing: border-box;
                            // padding-bottom: 5px;
                            background: #e6f2fd;
                            border-radius: 5px;
                            margin-right: 8px;
                            margin-bottom: 8px;
                            ::v-deep .el-checkbox {
                                display: flex;
                            }
                            ::v-deep .el-checkbox__label {
                                font-size: 13px;
                                white-space: normal;
                                margin-right: 8px;
                            }
                            width: calc(33% - 8px);
                            ::v-deep .custom-control-input:checked ~ .custom-control-label::before {
                                border-color: #409eff;
                                background-color: #409eff;
                            }
                        }
                        .active-modifier-item {
                            background: #fdf6ec;
                        }
                    }
                }
                .light-bg {
                    background: #fdf6ec;
                    ::v-deep .el-collapse-item__header {
                        background-color: #fdf6ec !important;
                        border-bottom: #f5f5fa 2px solid;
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

    .footer-box {
        height: 70px;
        padding: 0 20px;
        box-sizing: border-box;
        background-color: #fff;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        box-shadow: 0 5px 25px rgba(34, 41, 47, 0.1);
    }
}

// @media screen and (max-width: 750px) {
//     .pint-range {
//         .menu-box {
//             display: none;
//         }
//         .meal-box {
//             width: 100% !important;
//         }
//     }
// }
</style>
