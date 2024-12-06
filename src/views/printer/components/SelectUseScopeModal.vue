<template>
    <Modal v-model="visible" :title="$t('setPrintRange')" @confirm="confirm" @cancel="visible = false">
        <h2 class="mt-12">{{ printDets && printDets.name }}</h2>
        <div class="header-box">
            <Tabs :tabs="tabList" :active-index.sync="active"></Tabs>
            <div class="tip" v-if="printDets && printDets.type == 5">
                <div class="text" v-show="tipShow">{{ $t('printRangeTips') }}</div>
                <i class="el-icon-warning-outline" @click="tipShow = !tipShow"></i>
            </div>
        </div>
        <!-- 餐品 -->
        <template v-if="active === 0">
            <!-- 餐品分组 -->
            <GroupingDisplay
                :title="$t('selectPrintableMealGroup')"
                :button-text="`+ ${$t('addGroup')}`"
                :empty-text="$t('noGroups')"
                :groups="showMealGroupingList"
                :loading="loading"
                key="mealGrouping"
                @addGroup="openAddMealGroupingModal"
                @removeGroup="removeMealGroupingList"
            >
                <template #title>
                    <el-tabs v-model="activeName">
                        <el-tab-pane :label="item.name" :name="item.id" v-for="item in filterMealGroupList" :key="item.id"></el-tab-pane>
                    </el-tabs>
                </template>
            </GroupingDisplay>
            <!-- 餐品列表 -->
            <GroupingDisplay
                :type="'specification'"
                :title="$t('otherPrintableMealItems')"
                :button-text="`+ ${$t('addMealItem')}`"
                :empty-text="$t('noMealItems')"
                :groups="mealList"
                :loading="loading"
                @addGroup="openSelectMealModal"
                @removeGroup="removeMealList"
            ></GroupingDisplay>
        </template>
        <!-- 口味加料 -->
        <template v-else>
            <!-- 口味加料分组 -->
            <GroupingDisplay
                :title="$t('selectPrintableFlavorAdditionGroup')"
                :button-text="`+ ${$t('createNewFlavorAdditionGroup')}`"
                :empty-text="$t('noFlavorToppingsLibraryAvailable')"
                :groups="flavorGroupingList"
                :loading="loading"
                key="flavorGrouping"
                @addGroup="openAddFlavorGroupingModal"
                @removeGroup="removeFlavorGroupingList"
            ></GroupingDisplay>
            <!-- 口味加料项 -->
            <GroupingDisplay
                :title="$t('otherPrintableFlavorAdditions')"
                :button-text="`+ ${$t('addFlavorAddition')}`"
                :empty-text="$t('noFlavorAdditions')"
                :groups="flavorList"
                :loading="loading"
                @addGroup="openFlavorModal"
                @removeGroup="removeFlavorList"
            ></GroupingDisplay>
        </template>
        <!-- 添加餐品分组弹框 -->
        <SelectMealGroupingModal ref="selectMealGroupingModal" :title="$t('chooseMealGroup')" :groupingData="meaGrouping" @confirm="mealGroupConfirm"></SelectMealGroupingModal>
        <!-- 添加口味加料分组弹框 -->
        <SelectGroupingModal
            :table-data="flavorGroupingList"
            :loading="modalLoading"
            :groupingData="flavorGrouping"
            ref="selectTasteGroupingModal"
            :title="$t('selectModifierGroup')"
            :text="$t('chargeName')"
            @confirm="flavorGroupingList = $event"
        ></SelectGroupingModal>
        <!-- 选择餐品弹框 -->
        <SelectMealModal ref="selectMealModal" :is-count="true" :is-contain-del="true" :type="'specification'" :showMealGroupingList="mealGroupingList" @confirm="mealList = $event"></SelectMealModal>
        <!-- 选择口味加料项 -->
        <FlavorSelectionModal ref="flavorSelectionModal" :flavorGroupingList="flavorGroupingList" :is-count="true" @confirm="flavorList = $event"></FlavorSelectionModal>
    </Modal>
</template>

<script>
import Tabs from '@/views/product/list/charging/components/Tabs.vue';
import GroupingDisplay from '@/views/pay/components/GroupingDisplay.vue';
import SelectGroupingModal from '@/views/pay/components/SelectGroupingModal.vue';
import SelectMealModal from '@/views/product/charging/components/SelectMealModal.vue';
import FlavorSelectionModal from '@/views/printer/components/FlavorSelectionModal.vue';
import { printing_detail, printing_update } from '@/api/modules/printer';
import scopeOptionsMixins from '@/mixins/scopeOptionsMixins';
import SelectMealGroupingModal from '@/views/pay/components/SelectMealGroupingModal.vue';

export default {
    name: 'SelectUseScopeModal',
    components: {
        SelectGroupingModal,
        GroupingDisplay,
        Tabs,
        SelectMealModal,
        FlavorSelectionModal,
        SelectMealGroupingModal
    },
    mixins: [scopeOptionsMixins],
    data() {
        return {
            visible: false,
            tabList: [this.$t('meal')],
            active: 0,
            item: {},
            // 餐品分组列表
            mealGroupingList: [],
            // 餐品列表
            mealList: [],
            // 口味加料分组列表
            flavorGroupingList: [],
            // 口味加料列表
            flavorList: [],
            // 加载状态
            loading: true,
            // 打印机详情
            printerDetail: {},
            // 分组菜单选中状态
            activeName: 0,
            tipShow: false
        };
    },
    computed: {
        // 显示需要显示的分组
        showMealGroupingList() {
            let findItem = this.mealGroupingList.find((item) => item.id === this.activeName);
            if (findItem === undefined) return [];
            return findItem.childMenuList?.filter((val) => val.isShow);
        },
        // 筛选出有选择分组的菜单
        filterMealGroupList() {
            return this.mealGroupingList.filter((item) => item.childMenuList.length > 0);
        }
    },
    methods: {
        async confirm({ showSubmitLoading }) {
            showSubmitLoading(true);
            // 获取菜单下分组的id集合
            const menuIds = this.mealGroupingList.flatMap((item) => {
                return item.childMenuList.map((val) => val.id);
            });
            const assPrintingDTO = {
                // 选中的菜单分组ids
                menuIds,
                // 选中的餐品ids
                mealIds: [...new Set(this.mealList.map((item) => item.mealId))],
                // 选中的餐品规格ids
                specificationIds: this.mealList.map((item) => item.id),
                // 选中的口味加料库ids
                materialIds: this.flavorGroupingList.map((item) => item.id),
                // 选中的口味加料库选项ids
                materialOptionsIds: this.flavorList.map((item) => item.id)
            };

            try {
                await this.updatePrint(assPrintingDTO);
                this.$message.success();
            } catch (error) {
                this.$message.error();
                console.log(error);
            } finally {
                showSubmitLoading(false);
            }

            this.$emit('confirm', assPrintingDTO);
            this.visible = false;
        },
        open(printDets, isSelectAll) {
            this.printDets = printDets;

            // 重置数据
            this.mealGroupingList = [];
            this.mealList = [];
            this.flavorGroupingList = [];
            this.flavorList = [];

            //打开弹框
            this.visible = true;

            this.initData(printDets, isSelectAll);
        },
        // 初始化数据 主要处理异步任务
        async initData(printDets, isSelectAll) {
            // 获取打印详情
            await this.getPrintingDetail(printDets.id);

            if (isSelectAll) {
                this.selectAllGroups();
            }
        },
        // 根据规格拆分
        dealMealForSpec(meal) {
            let meals = [];
            // 处理规格拆分
            meal.map((item) => {
                if (item.mealSpecificationList && item.mealSpecificationList.length > 1) {
                    item.mealSpecificationList?.map((spec, index) => {
                        meals.push({ ...item, specification: spec.name, specId: spec.id });
                    });
                } else {
                    meals.push({ ...item, specId: item.mealSpecificationList[0].id });
                }
            });
            return meals;
        },
        // 获取打印详情
        async getPrintingDetail(id) {
            try {
                // 开启loading
                this.loading = true;

                // 发送请求
                const res = await printing_detail(id);
                const { changedMenuIds, changedSpecificationIds, changedMaterialIds, changedMaterialOptionsIds } = res;
                this.printerDetail = res;
                //标签小票的打印范围不需要显示口味加料
                this.tabList = this.printerDetail.type == 2 ? [this.$t('meal'), this.$t('flavorAdditions')] : [this.$t('meal')];

                // 进行赋值
                this.mealGroupingList = changedMenuIds;
                this.mealList = changedSpecificationIds.map(({ mealId, mealSpecificationId, mealName, name, menuId }) => ({
                    mealId,
                    menuId,
                    id: mealSpecificationId,
                    name: mealName,
                    specification: name
                }));
                this.flavorGroupingList = changedMaterialIds;
                this.flavorList = changedMaterialOptionsIds;

                // 初始化选中项
                this.activeName = changedMenuIds[0]?.id;
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        // 全选所有分组
        selectAllGroups() {
            this.getMealGroupingData().then(() => {
                // 处理数据为全选格式
                this.mealGroupingList = this.meaGrouping.map((item) => {
                    const newItem = { ...item };
                    newItem.childMenuList = newItem.childMenuList.flatMap((val) => {
                        const newVal = { ...val, id: val.menuId };
                        const childMenuList = newVal.childMenuList.map((child) => ({ ...child, isShow: false, id: child.menuId }));
                        newVal.isShow = true;
                        delete newVal.childMenuList;
                        return [newVal, ...childMenuList];
                    });
                    return newItem;
                });
                this.activeName = this.mealGroupingList[0]?.id;
            });
            this.getFlavorGroupingData().then(() => {
                this.flavorGroupingList = this.flavorGrouping;
            });
        },
        // 修改打印机适用范围
        updatePrint(assPrintingDTO) {
            const data = {
                assPrintingDTO,
                id: this.printDets.id,
                merchantId: this.merchantDetail.merchantId
            };
            return new Promise((resolve, reject) => {
                printing_update(data)
                    .then((res) => {
                        resolve(res);
                    })
                    .catch((error) => {
                        reject(error);
                    });
            });
        },
        recursionList(arr) {
            // 选中的id, 用于打开选择餐品分组弹框时初始化选中状态
            const idLIst = this.mealGroupingList.flatMap((item) => {
                return [item.id, ...item.childMenuList.map((val) => val.id)];
            });
            // 递归为所有元素添加show与check，并返回新数组
            return arr.map((item) => {
                // 创建一个新的对象，避免直接修改原始数组
                const newItem = { ...item };
                // 添加 show 和 check 属性
                newItem.show = true;
                newItem.id = newItem?.id || newItem.menuId;
                newItem.check = idLIst.includes(newItem.id);

                // 递归处理子菜单列表
                if (newItem.childMenuList && newItem.childMenuList.length > 0) {
                    newItem.childMenuList = this.recursionList(newItem.childMenuList);
                    newItem.check = newItem.childMenuList.filter((val) => val.check).length === newItem.childMenuList.length;
                }
                return newItem;
            });
        },
        // 打开添加餐品分组弹窗
        async openAddMealGroupingModal() {
            // 打开餐品分组弹框
            this.$refs.selectMealGroupingModal.open();

            // 获取餐品分组数据
            await this.getMealGroupingData();
            // 处理分组数据添加show与check属性
            this.meaGrouping = this.recursionList(this.meaGrouping);
        },
        // 打开添加餐品弹窗
        openSelectMealModal() {
            // 打开餐品弹窗
            this.$refs.selectMealModal.open(this.mealList, false);
        },
        // 打开添加口味加料分组弹框
        openAddFlavorGroupingModal() {
            // 打开口味加料分组弹框
            this.$refs.selectTasteGroupingModal.open();

            // 获取口味加料分组数据
            this.getFlavorGroupingData();
        },
        // 打开添加口味加料选项弹框
        openFlavorModal() {
            this.$refs.flavorSelectionModal.open(this.flavorList, false);
        },
        // 分组弹框确认
        mealGroupConfirm(mealGroupingList) {
            // 修改分组列表
            this.mealGroupingList = mealGroupingList;
            // 将选中的tab设置为第一个
            this.activeName = this.filterMealGroupList[0]?.id;
        },
        // 移除餐品分组列表
        removeMealGroupingList(id) {
            // 删除一级并一同删除二级
            this.mealGroupingList = this.mealGroupingList
                .map((item) => {
                    // 删除一级并一同删除二级
                    item.childMenuList = item.childMenuList.filter((val) => val.id !== id).filter((val) => val.pid !== id);
                    // 如果分组没有选中项, 移除菜单
                    if (item.childMenuList.length === 0) return null;
                    return item;
                })
                .filter((item) => item);
        },
        // 移除餐品列表
        removeMealList(id) {
            this.mealList = this.mealList.filter((item) => item.id !== id);
        },
        // 移除口味加料分组列表
        removeFlavorGroupingList(id) {
            this.flavorGroupingList = this.flavorGroupingList.filter((item) => item.id !== id);
        },
        // 移除口味加料列表
        removeFlavorList(id) {
            this.flavorList = this.flavorList.filter((item) => item.id !== id);
        }
    }
};
</script>
<style scoped lang="scss">
.header-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .tip {
        display: flex;
        align-items: center;
        .text {
            padding: 3px 10px;
            border-radius: 5px;
            background-color: rgba(0, 0, 0, 0.7);
            color: #fff;
            margin-right: 5px;
        }
        .el-icon-warning-outline {
            font-size: 20px;
            cursor: pointer;
        }
    }
}
</style>
