<template>
    <div class="pint-range">
        <div class="header-box">
            <div class="title">{{ $t('mealList') }}</div>
            <div class="d-flex align-items-center">
                <b-form-input v-model.lazy="inputValue" class="search" :placeholder="$t('mealMoidifierSearch')" @keyup.enter.native="searchIt" />
                <modalSelect class="ml-20" />
            </div>
        </div>

        <el-empty style="padding-top: 30px; box-sizing: border-box; height: calc(100vh - 290px)" v-if="menuList.filter((menu) => menu.isShow).length == 0" :description="$t('tableNoData')"></el-empty>
        <div style="width: 100%" v-else>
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
                <div class="meal-box" ref="mealbox" :style="!countObj.mealCount && !countObj.modifierCount ? `height: calc(100vh - 290px);` : ''">
                    <!-- 菜单循环 -->
                    <div class="group-box" v-for="(item, index) in menuList" :key="index" v-show="item.isShow">
                        <div class="menu">
                            <el-checkbox v-model="item.isCheck" :true-label="1" :false-label="0" @change="(val) => menuOutSideChange(val, item)">
                                <div style="font-size: 16px; font-weight: bold">{{ item.menuName }}</div>
                            </el-checkbox>
                        </div>
                        <!-- 菜单分组循环 -->
                        <div v-for="(menu, i) in item.groupList" :key="i" :ref="`menu${index}${i}`" v-show="menu.isShow">
                            <div class="menu-item">
                                <el-checkbox class="flexSpace" v-model="menu.isCheck" :true-label="1" :false-label="0" @change="(val) => menuChange(val, menu, item, true)">
                                    {{ menu.groupName }}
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
                                        @change="(val) => mealChange(val, meal, menu, item, true)"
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
                                                            @change="(val) => mealChange(val, meal, menu, item, true)"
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
                                                            <el-checkbox
                                                                v-model="spec.isCheck"
                                                                :true-label="1"
                                                                :false-label="0"
                                                                @change="(val) => mealSpecChange(val, spec, meal, menu, item, true)"
                                                            ></el-checkbox>
                                                            <span class="check-text">{{ spec.specificationName }}</span>
                                                        </div>
                                                    </template>
                                                    <div class="modifier-group">
                                                        <!-- 口味加料组循环   -->
                                                        <AppCollapse>
                                                            <div class="modifier-group-item" v-for="(modifierGroup, mdgI) in spec.materialList" :key="mdgI" v-show="modifierGroup.isShow">
                                                                <AppCollapseItem :isVisible.sync="modifierGroup.collapse">
                                                                    <!-- modifier -->
                                                                    <template slot="header">
                                                                        <div class="modifier-group-title" :class="modifierGroup.isLight && isLightShow ? 'light-bg' : ''">
                                                                            <div class="d-flex">
                                                                                <el-checkbox
                                                                                    style="padding-right: 10px"
                                                                                    v-model="modifierGroup.isCheck"
                                                                                    :true-label="1"
                                                                                    :false-label="0"
                                                                                    @click.native.stop
                                                                                    @change="(val) => modifierGroupChange(val, modifierGroup, spec, meal, menu, item, true)"
                                                                                ></el-checkbox>
                                                                                {{ modifierGroup.materialName }}
                                                                            </div>
                                                                            <i :class="modifierGroup.collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" style="font-size: 20px"></i>
                                                                        </div>
                                                                    </template>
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
                                                                                @change="(val) => modifierChange(val, modifier, modifierGroup, spec, meal, menu, item, true)"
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
            <SubmitButton class="ml-20" :text="$t('save')" @click="openCheckModal" />
        </div>

        <!-- 确认修改弹窗 -->
        <complexChangeModal :complexDatas="complexDatas" @confirm="submitFun" ref="complexChangeModal" />
    </div>
</template>
<script>
import { print_range_search, save_print_range, get_complex_printer_status } from '@/api/modules/printer.js';
import complexChangeModal from './Modal/complexChangeModal.vue';
import modalSelect from './modalSelect';
import { mapState } from 'vuex';
import TagItem from './TagItem.vue';

export default {
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('printer', ['currentScheme', 'keyword', 'rangeModalType'])
    },
    components: { modalSelect, TagItem, complexChangeModal },
    data() {
        return {
            visible: false,
            currentMenu: 'menu00',
            scrolling: false,
            defaultVisible: true,
            menuList: [],
            inputValue: '',
            isLightShow: false,
            mealOpenList: [],
            countObj: { mealCount: 0, modifierCount: 0 },
            mealIdList: [], // 服务端返回的需要高亮的餐品id数组
            defaultIds: [], // 服务端返回的初始需要高亮的口味加料及其所有父级id数组
            specIdList: [], // 服务端返回的需要高亮的规格id数组
            lastSrollTop: 0,
            complexDatas: {}
        };
    },
    methods: {
        reset() {
            this.inputValue = '';
            this.$store.commit('printer/SET_KEYWORD', this.inputValue);
            this.currentMenu = 'menu00';
            this.mealOpenList = [];
            this.isLightShow = false;
            this.$store.dispatch('printer/clearAllDatas');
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
            this.$emit('load', true);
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
                        this.$emit('load', false);
                    });
                    this.countObj = {
                        mealCount: datas.mealIdList.length,
                        modifierCount: datas.optionIdList.length
                    };
                    this.mealIdList = datas.mealIdList;
                    this.specIdList = datas.specIdList;
                })
                .catch(() => {
                    this.$emit('load', false);
                })
                .finally(() => {
                    this.$emit('load', false);
                });
        },
        // 处理高亮 初始化赋值属性
        dealLightData(list, specIdList, modifierList) {
            // 将需要查找的ID转为Set提高查找性能
            const specIdSet = new Set(specIdList);
            const modifierIdSet = new Set(modifierList);
            const defaultIds = new Set(); // 使用Set自动去重
            // 遍历菜单数据
            for (const menu of list) {
                menu.collapse = true; // 测试用
                // 遍历分组
                for (const group of menu.groupList) {
                    // 遍历餐品
                    for (const meal of group.mealList) {
                        meal.isLight = 0;
                        meal.collapse = false;
                        let mealShouldHighlight = false;
                        // 遍历规格
                        for (const spec of meal.specificationList) {
                            spec.isLight = 0;
                            let specShouldHighlight = false;
                            // 检查规格是否需要高亮
                            if (specIdSet.has(spec.specificationId)) {
                                spec.isLight = 1;
                                mealShouldHighlight = true;
                                defaultIds.add(spec.specificationId);
                                defaultIds.add(meal.mealId);
                                specShouldHighlight = true;
                            }
                            // 遍历加料组
                            for (const modifierGroup of spec.materialList) {
                                modifierGroup.collapse = true;
                                modifierGroup.isLight = 0;
                                let groupShouldHighlight = false;
                                // 遍历加料选项
                                for (const modifier of modifierGroup.optionList) {
                                    modifier.isLight = 0;
                                    if (modifierIdSet.has(modifier.optionId)) {
                                        modifier.isLight = 1;
                                        groupShouldHighlight = true;
                                        specShouldHighlight = true;
                                        mealShouldHighlight = true;
                                        // 记录所有相关ID
                                        defaultIds.add(modifier.optionId);
                                        defaultIds.add(modifierGroup.materialId);
                                        defaultIds.add(spec.specificationId);
                                        defaultIds.add(meal.mealId);
                                    }
                                }
                                // 设置加料组高亮状态
                                if (groupShouldHighlight) {
                                    modifierGroup.isLight = 1;
                                }
                            }
                            // 设置规格高亮状态
                            if (specShouldHighlight) {
                                spec.isLight = 1;
                            }
                        }
                        // 设置餐品高亮状态
                        if (mealShouldHighlight) {
                            meal.isLight = 1;
                        }
                    }
                }
            }
            // 将Set转为数组
            this.defaultIds = Array.from(defaultIds);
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
        getRepeatObj(meal, menu, item) {
            return {
                mealName: meal.mealName,
                groupName: menu.groupName,
                menuName: item.menuName
            };
        },
        // modifier选择
        modifierChange(val, modifier, modifierGroup, spec, meal, menu, item, mark) {
            // mark ：是否发生变动 才做记录
            if (mark) {
                this.$store.dispatch('printer/pushOrRemoveComplexMeal', {
                    id: `${item.menuId}${menu.groupId}${meal.mealId}${spec.specificationId}${modifierGroup.materialId}${modifier.optionId}`,
                    sort: meal.mealId,
                    isCheck: val,
                    modifierName: modifier.optionName,
                    modifierGroupName: modifierGroup.materialName,
                    specificationsName: spec.specificationName ? spec.specificationName : '-',
                    ...this.getRepeatObj(meal, menu, item)
                });
            }
            // 是服务端返回的需要高亮的数组 再进行高亮处理
            if (this.defaultIds.includes(modifier.optionId)) {
                this.$set(modifier, 'isLight', val ? 0 : 1);
                // 判断是否全部不亮 修改加料组状态
                const isCheckList = modifierGroup.optionList.filter((item) => item.isLight == 0);
                this.$set(modifierGroup, 'isLight', Boolean(isCheckList.length === modifierGroup.optionList.length) ? 0 : 1);
                //  判断是否加料组全部不亮 修改规格状态
                const isSpecCheckList = spec.materialList.filter((item) => item.isLight == 0);
                this.$set(spec, 'isLight', Boolean(isSpecCheckList.length === spec.materialList.length) ? 0 : 1);
                //  判断是否所有规格全部不亮 修改餐品状态
                const isMealCheckList = meal.specificationList.filter((item) => item.isLight == 0);
                this.$set(meal, 'isLight', Boolean(isMealCheckList.length === meal.specificationList.length) ? 0 : 1);
            }
        },
        // modifier分组选择
        modifierGroupChange(val, modifierGroup, spec, meal, menu, item, mark) {
            // mark ：是否发生变动 才做记录
            if (mark) {
                this.$store.dispatch('printer/pushOrRemoveComplexMeal', {
                    id: `${item.menuId}${menu.groupId}${meal.mealId}${spec.specificationId}${modifierGroup.materialId}`,
                    sort: meal.mealId,
                    isCheck: val,
                    modifierName: '-',
                    modifierGroupName: modifierGroup.materialName,
                    specificationsName: spec.specificationName ? spec.specificationName : '-',
                    ...this.getRepeatObj(meal, menu, item)
                });
            }
            modifierGroup.optionList?.map((modifier) => {
                this.modifierChange(val, modifier, modifierGroup, spec, meal, menu, item, modifier.isCheck != val);
                if (modifier.isCheck != val) this.$set(modifier, 'isCheck', val);
            });
        },
        // 餐品规格选择
        mealSpecChange(val, spec, meal, menu, item, mark) {
            // 多规格 且 mark ：是否发生变动 才做记录
            if (meal.specificationList.length > 1 && mark) {
                this.$store.dispatch('printer/pushOrRemoveComplexMeal', {
                    id: `${item.menuId}${menu.groupId}${meal.mealId}${spec.specificationId}`,
                    sort: meal.mealId,
                    isCheck: val,
                    modifierName: '-',
                    modifierGroupName: '-',
                    specificationsName: spec.specificationName ? spec.specificationName : '-',
                    ...this.getRepeatObj(meal, menu, item)
                });
            }
            // 向下管理
            spec.materialList?.map((modifierGroup) => {
                this.modifierGroupChange(val, modifierGroup, spec, meal, menu, item, modifierGroup.isCheck != val);
                if (modifierGroup.isCheck != val) this.$set(modifierGroup, 'isCheck', val);
            });
            // 修改自身高亮状态 及 餐品是否高亮
            if (this.defaultIds.includes(spec.specificationId)) {
                this.$set(spec, 'isLight', val ? 0 : 1);
                // 是否全不亮
                const isCheckList = meal.specificationList.filter((item) => item.isLight == 0);
                this.$set(meal, 'isLight', Boolean(isCheckList.length === meal.specificationList.length) ? 0 : 1);
            }
        },
        // 餐品选择
        mealChange(val, meal, menu, item, mark) {
            // mark ：是否发生变动 才做记录
            if (mark) {
                this.$store.dispatch('printer/pushOrRemoveComplexMeal', {
                    id: `${item.menuId}${menu.groupId}${meal.mealId}`,
                    sort: meal.mealId,
                    isCheck: val,
                    modifierName: '-',
                    modifierGroupName: '-',
                    specificationsName: '-',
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
                this.$store.dispatch('printer/pushOrRemoveComplexGroup', {
                    id: `${item.menuId}${menu.groupId}`,
                    isCheck: val,
                    groupName: menu.groupName,
                    menuName: item.menuName
                });
            }
            menu.mealList?.map((meal) => {
                this.mealChange(val, meal, menu, item, meal.isCheck != val);
                if (meal.isCheck != val) this.$set(meal, 'isCheck', val);
            });
        },
        // 菜单选择
        menuOutSideChange(val, item) {
            item.groupList?.map((menu) => {
                this.menuChange(val, menu, item, menu.isCheck != val);
                if (menu.isCheck != val) this.$set(menu, 'isCheck', val);
            });
        },
        // 默认展开所有modifier
        openCollapse(spec) {
            return spec.materialList?.map((item) => item.materialId);
        },
        // 获取高亮List
        getLightItems() {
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
        // 打开二次确认弹框
        async openCheckModal() {
            const data = await this.$store.dispatch('printer/loadComplexDatas');
            const { groups, meals } = data;
            // 页面勾选未变更
            if (groups.length == 0 && meals.length == 0) {
                // 打印模式也没变更
                if (this.currentScheme.rangeMode == this.rangeModalType) {
                    this.$message.success('successful');
                } else {
                    // 打印模式变更
                    this.submitFun();
                }
            } else {
                this.complexDatas = data;
                this.$refs.complexChangeModal.visible = true;
            }
        },
        // 保存
        submitFun() {
            // console.log('当前保存数据---> 复杂模式 --- 🦀🦀🦀', this.menuList);
            this.$refs.complexChangeModal.visible = false;
            this.$emit('load', true);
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
                        this.$message.success('successful');
                        this.$store.dispatch('printer/getPrinterSchemeList').then(() => {
                            this.reset();
                        });
                    });
                })
                .catch(() => {
                    this.$emit('load', false);
                });
        },
        // 查结果
        getResult(Function) {
            get_complex_printer_status(this.userInfo.merchantId)
                .then((data) => {
                    if (data) {
                        Function();
                    } else {
                        // 过2s再调用查询 否则调用太频繁啦
                        setTimeout(() => {
                            this.getResult(Function);
                        }, 2000);
                    }
                })
                .catch(() => {
                    this.$emit('load', false);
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
        flex-shrink: 0;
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
    ::v-deep .el-checkbox__input.is-disabled .el-checkbox__inner {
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
                display: flex;
                justify-content: space-between;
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
                justify-content: flex-start;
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
