<template>
    <Modal v-model="visible" :title="$t('selectApplicableRange')" @confirm="confirm" @cancel="visible = false">
        <h2>{{ rateData.taxName }}</h2>
        <div class="mt-12">
            <span class="mr-12">{{ $t('diningInTaxRate') }}：{{ formatBy100(rateData.dineInRate) }}%</span>
            <span class="mr-12">{{ $t('pickupTaxRate') }}：{{ formatBy100(rateData.pickupRate) }}%</span>
            <span>{{ $t('deliveryTaxRate') }}：{{ formatBy100(rateData.deliveryRate) }}%</span>
        </div>
        <Tabs :tabs="tabList" :active-index.sync="active"></Tabs>
        <!-- 餐品 -->
        <div v-if="active === 0" key="0">
            <GroupingDisplay
                :title="$t('selectMealGroupForTax')"
                :button-text="`+ ${$t('addGroup')}`"
                :empty-text="$t('noGroups')"
                :groups="showMealGroupingList"
                @addGroup="openAddMealGroupingModal"
                @removeGroup="removeMealGroupingList"
            >
                <template #title>
                    <el-tabs v-model="activeName">
                        <el-tab-pane
                            :label="item.name"
                            :name="item.id"
                            v-for="item in filterMealGroupList"
                            :key="item.id"
                        ></el-tab-pane>
                    </el-tabs>
                </template>
            </GroupingDisplay>
            <GroupingDisplay
                :title="$t('otherMealItems')"
                :button-text="`+ ${$t('addMealItem')}`"
                :empty-text="$t('noMealItems')"
                :groups="mealList"
                @addGroup="openSelectMealModal"
                @removeGroup="removeMealList"
            ></GroupingDisplay>
        </div>
        <!-- 口味加料 -->
        <div v-else key="1">
            <GroupingDisplay
                :title="$t('selectFlavorAdditionGroupForTax')"
                :button-text="`+ ${$t('createNewFlavorAdditionGroup')}`"
                :empty-text="$t('noFlavorAdditions')"
                :groups="flavorGroupingList"
                @addGroup="openAddFlavorGroupingModal"
                @removeGroup="removeFlavorGroupingList"
            ></GroupingDisplay>
            <GroupingDisplay
                :title="$t('otherFlavorAdditions')"
                :button-text="`+ ${$t('addFlavorAddition')}`"
                :empty-text="$t('noFlavorAdditions')"
                :groups="flavorList"
                @addGroup="openFlavorSelectionModal"
                @removeGroup="removeFlavorList"
            ></GroupingDisplay>
        </div>
        <!-- 添加餐品分组弹框 -->
        <!-- <SelectGroupingModal
            :table-data="mealGroupingList"
            :loading="modalLoading"
            :groupingData="meaGrouping"
            ref="selectMeaGroupingModal"
            :text="$t('groupName')"
            :title="$t('chooseMealGroup')"
            @confirm="mealGroupingList = $event"
        ></SelectGroupingModal> -->
        <SelectMealGroupingModal
            ref="selectMealGroupingModal"
            :title="$t('chooseMealGroup')"
            :groupingData="meaGrouping"
            @confirm="mealGroupConfirm"
        ></SelectMealGroupingModal>
        <!-- 添加口味加料分组弹框 -->
        <SelectGroupingModal
            :table-data="flavorGroupingList"
            :loading="modalLoading"
            :groupingData="flavorGrouping"
            ref="selectTasteGroupingModal"
            :text="$t('chargeName')"
            :title="$t('chooseFlavorAdditionGroup')"
            @confirm="flavorGroupingList = $event"
        ></SelectGroupingModal>
        <SelectMealModal
            ref="selectMealModal"
            :is-count="true"
            :is-contain-del="true"
            @confirm="mealList = $event"
        ></SelectMealModal>
        <FlavorSelectionModal
            ref="flavorSelectionModal"
            :is-count="true"
            @confirm="flavorList = $event"
        ></FlavorSelectionModal>
    </Modal>
</template>
<script>
import Tabs from '@/views/product/list/charging/components/Tabs.vue'
import GroupingDisplay from '@/views/pay/components/GroupingDisplay.vue'
import SelectGroupingModal from '@/views/pay/components/SelectGroupingModal.vue'
import SelectMealGroupingModal from '@/views/pay/components/SelectMealGroupingModal.vue'
import SelectMealModal from '@/views/product/charging/components/SelectMealModal.vue'
import { mapState, mapActions } from 'vuex'
import scopeOptionsMixins from '@/mixins/scopeOptionsMixins'
import FlavorSelectionModal from '@/views/printer/components/FlavorSelectionModal.vue'
import { menu_all_tax_update } from '@/api/modules/pay'

export default {
    name: 'SelectSuitableScopeModal',
    components: {
        FlavorSelectionModal,
        SelectGroupingModal,
        SelectMealModal,
        GroupingDisplay,
        Tabs,
        SelectMealGroupingModal,
    },
    mixins: [scopeOptionsMixins],
    data() {
        return {
            // 弹窗显示控制
            visible: false,
            // 税率数据
            rateData: {},
            active: 0,
            tabList: [this.$t('meal'), this.$t('flavorAdditions')],
            // 餐品分组列表
            mealGroupingList: [],
            // 餐品列表
            mealList: [],
            // 口味加料分组列表
            flavorGroupingList: [],
            // 口味加料列表
            flavorList: [],
            // 分组菜单选中状态
            activeName: 0,
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // 显示需要显示的分组
        showMealGroupingList() {
            let findItem = this.mealGroupingList.find((item) => item.id === this.activeName)
            if (findItem === undefined) return []
            return findItem.childMenuList?.filter((val) => val.isShow)
        },
        // 筛选出有选择分组的菜单
        filterMealGroupList() {
            return this.mealGroupingList.filter((item) => item.childMenuList.length > 0)
        },
        // 选中的id, 用于打开选择餐品分组弹框时初始化选中状态
        idLIst() {
            return this.filterMealGroupList.flatMap((item) => {
                return [item.id, ...item.childMenuList.map((val) => val.id)]
            })
        },
    },
    methods: {
        ...mapActions('pay', ['getList']),
        async confirm({ showSubmitLoading }) {
            showSubmitLoading(true)
            // 获取菜单下分组的id集合
            const menuIds = this.mealGroupingList.flatMap((item) => {
                return item.childMenuList.map((val) => val.id)
            })
            const data = {
                // 口味加料库
                materialIds: this.flavorGroupingList.map((item) => item.id),
                // 口味加料库选项
                materialOptionsIds: this.flavorList.map((item) => item.id),
                // 餐品
                mealIds: this.mealList.map((item) => item.mealId),
                // 菜单分组
                menuIds,
                // 商家id
                merchantId: this.merchantDetail.merchantId,
                // 税id
                taxId: this.rateData.taxId,
            }
            try {
                await menu_all_tax_update(data)
                this.$message.success()
                this.$bus.$emit('getList')
                this.visible = false
                this.$emit('confirm')
            } catch (error) {
                console.log(error)
            } finally {
                showSubmitLoading(false)
            }
        },
        open(data) {
            this.rateData = data
            const {
                detailMaterialOfTaxVOList,
                detailMaterialOptionsOfTaxVOList,
                detailMealOfTaxVOList,
                detailMenuOfTaxVOList,
            } = this.rateData.detailAllAssOfTax
            // 餐品分类
            this.mealGroupingList = detailMenuOfTaxVOList.map((item) => {
                item.id = item.menuId
                item.name = item.menuName
                item.childMenuList = item.childMenuList.map((val) => ({ ...val, id: val.menuId, name: val.menuName }))
                return item
            })
            // 餐品列表
            this.mealList = detailMealOfTaxVOList.map((item) => ({ ...item, id: item.mealId, name: item.mealName }))
            // 口味加料分组
            this.flavorGroupingList = detailMaterialOfTaxVOList.map((item) => ({
                ...item,
                id: item.materialId,
                name: item.materialName,
            }))
            // 口味加料列表
            this.flavorList = detailMaterialOptionsOfTaxVOList.map((item) => ({
                ...item,
                id: item.materialOptionsId,
                name: item.materialOptionsName,
            }))

            // 初始化选中项
            this.activeName = this.mealGroupingList[0]?.id
            this.visible = true
        },
        recursionList(arr) {
            // 递归为所有元素添加show与check，并返回新数组
            return arr.map((item) => {
                // 创建一个新的对象，避免直接修改原始数组
                const newItem = { ...item }
                // 添加 show 和 check 属性
                newItem.show = true
                newItem.id = newItem?.id || newItem.menuId
                newItem.check = this.idLIst.includes(newItem.id)

                // 递归处理子菜单列表
                if (newItem.childMenuList && newItem.childMenuList.length > 0) {
                    newItem.childMenuList = this.recursionList(newItem.childMenuList)
                    newItem.check = newItem.childMenuList.filter(val=>val.check).length ===  newItem.childMenuList.length
                }
                return newItem
            })
        },
        // 打开添加餐品分组弹窗
        async openAddMealGroupingModal() {
            // 打开餐品分组弹框
            this.$refs.selectMealGroupingModal.open()

            // 获取餐品分组数据
            await this.getMealGroupingData()
            // 处理分组数据添加show与check属性
            this.meaGrouping = this.recursionList(this.meaGrouping)
        },
        // 分组弹框确认
        mealGroupConfirm(mealGroupingList) {
            // 修改分组列表
            this.mealGroupingList = mealGroupingList
            // 将选中的tab设置为第一个
            this.activeName = this.filterMealGroupList[0]?.id
        },
        // 打开添加餐品弹框
        openSelectMealModal() {
            // 打开餐品弹框
            this.$refs.selectMealModal.open(this.mealList, false)
        },
        // 打开添加口味加料分组弹框
        openAddFlavorGroupingModal() {
            // 打开口味加料分组弹框
            this.$refs.selectTasteGroupingModal.open()

            // 获取餐品分组数据
            this.getFlavorGroupingData()
        },
        // 打开添加口味加料弹框
        openFlavorSelectionModal() {
            // 打开口味加料弹框
            this.$refs.flavorSelectionModal.open(this.flavorList, false)
        },
        // 移除餐品分组列表
        removeMealGroupingList(id) {
            // 深拷贝分组列表，避免影响到原数据
            const mealGroupingList = JSON.parse(JSON.stringify(this.mealGroupingList))
            // 删除一级并一同删除二级
            this.mealGroupingList = mealGroupingList
                .map((item) => {
                    // 删除一级并一同删除二级
                    item.childMenuList = item.childMenuList
                        .filter((val) => val.id !== id)
                        .filter((val) => val.pid !== id)
                    // 如果分组没有选中项, 移除菜单
                    if (item.childMenuList.length === 0) return null
                    return item
                })
                .filter((item) => item)
        },
        // 移除餐品列表
        removeMealList(id) {
            this.mealList = this.mealList.filter((item) => item.id !== id)
        },
        // 移除口味加料分组列表
        removeFlavorGroupingList(id) {
            this.flavorGroupingList = this.flavorGroupingList.filter((item) => item.id !== id)
        },
        // 移除口味加料列表
        removeFlavorList(id) {
            this.flavorList = this.flavorList.filter((item) => item.id !== id)
        },
    },
}
</script>
<style scoped lang="scss">
.gap-1 {
    gap: 1rem;
}

.btn_box {
    .button {
        min-width: fit-content;
    }
}
</style>
