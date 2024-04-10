<template>
    <div>
        <div class="mb-16">
<!--            <Tabs :tabs="tabList" :active-index.sync="active" @change="switchoverTab"></Tabs>-->
        </div>
        <SortTable
            :table-data="sortList"
            :table-columns="tableColumns"
            :priceKey="priceKey"
            @delete="deleteFun"
            @sortList="sortChange"
        ></SortTable>
<!--        <SortTable-->
<!--            v-show="active === 1"-->
<!--            :table-data="sortList"-->
<!--            :table-columns="tableColumns"-->
<!--            :priceKey="priceKey"-->
<!--            @delete="deleteFun"-->
<!--            @sortList="sortChange"-->
<!--        ></SortTable>-->
        <b-button class="px-40" variant="outline-primary" @click="openRelevancyMealModal">
            {{ $t('relatedItems') }}
        </b-button>
        <!-- 关联餐品弹框 -->
        <RelevancyMealModal
            ref="RelevancyMealModal"
            :menuType="menuType"
            :table-columns="modalTableColumns"
            :is-count="true"
            @confirm="relevancyMeal"
        ></RelevancyMealModal>
    </div>
</template>

<script>
import { sortTable } from '@/mixins/sortTable'
import RelevanceMealModal from '@/views/product/components/RelevanceMealModal.vue'
import CopyMealModal from '../../../components/CopyMealModal'
import RelevancyMealModal from '@/views/product/charging/components/RelevancyMealModal.vue'
import { mapState } from 'vuex'
import i18n from '@/libs/i18n'
import Tabs from './Tabs.vue'
import { findMinMaxByKey } from '@/utils/tools'
import SortTable from '@/views/product/charging/components/SortTable.vue'

export default {
    components: {
        Tabs,
        RelevanceMealModal,
        CopyMealModal,
        RelevancyMealModal,
        SortTable,
    },
    props: {
        initData: {
            type: Object,
            default: () => {},
        },
    },
    mixins: [sortTable],
    data() {
        return {
            //删除的餐品
            deleteList: [],
            active: 0,
            // 默认菜单
            mealList: [],
            // Lunch Hour
            /**
             * TODO 后续需要删除关于LH的逻辑
             */
            mealLhList: [],
            // 菜单类别 1店内菜单 2店内菜单LH 3线上菜单 4线上LH
            menuType: 1,
            modalTableColumns: [
                { key: 'check', label: '' },
                { key: 'name', label: i18n.t('mealName') },
                // { key: 'specification', label: i18n.t('specification') },
                { key: 'price', label: i18n.t('cost') },
                { key: 'paths', label: i18n.t('menuOrGroupMembership')}
            ],
            tableColumns: [
                { key: 'sort', label: '' },
                { key: 'name', label: i18n.t('meal') },
                { key: 'paths', label: i18n.t('categoryBelongs') },
                { key: 'mealSpecificationList', label: i18n.t('specification') },
                { key: 'price', label: i18n.t('cost') },
                { key: 'actions', label: i18n.t('actions') },
            ],
            tabList: [i18n.t('defaultMenu'), 'Lunch Hour'],
        }
    },
    computed: {
        ...mapState('chargingList', ['actionPopup']),
        //添加餐品弹窗的默认选中数组
        defaultSelected() {
            return this.sortList.map((item) => {
                return item.mealId
            })
        },
        // 当前选中的tab下的餐品
        sortList() {
            return this.mealList.filter((item) => !item?.isDelete)
        },
        priceKey() {
            return this.active === 0 ? 'price' : 'priceLh'
        },
    },
    watch: {
        initData(newVal) {
            if (newVal.mealList?.length) {
                this.mealList = [...newVal.mealList].map((item) => ({ ...item, id: item.mealId }))
            }
            if (newVal.mealLhList?.length) {
                this.mealLhList = [...newVal.mealLhList].map((item) => ({ ...item, id: item.mealId }))
            }
        },
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data())
        },
        // 获取现在的餐品列表
        getCurrentMealList() {
            return this.active === 0 ? this.mealList : this.mealLhList
        },
        // 删除关联餐品
        deleteFun(val, index) {
            const { actionPopup } = this
            //是编辑并且已经关联了
            if (actionPopup.id && val.assId) {
                const newList = this.mealList.filter((item) => item.id !== val.id)
                this.mealList = newList
            } else {
                this.mealList.splice(index, 1)
            }
        },
        // 餐品关联弹框确认事件
        relevancyMeal(list) {
            this.mealList = list
        },
        // 打开关联餐品弹框
        openRelevancyMealModal() {
            const isInitCheck = !this.actionPopup.id
            this.$refs.RelevancyMealModal.open(this.sortList, isInitCheck)
        },
        // 切换tab
        switchoverTab(index) {
            this.menuType = index === 0 ? 1 : 2
        },
        // 排序发生变化
        sortChange(list) {
            this.$nextTick(() => {
                this.mealList = [...list]
            })
        },
    },
}
</script>

<style></style>
