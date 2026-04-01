<template>
    <Modal v-model="visible" :title="$t('chooseFlavorAdditionGroup')" :cancel-text="$t('cancel')" @confirm="confirm" @cancel="close" body-class="custom-modal-body">
        <div v-loading="loading">
            <!-- 搜索框 -->
            <SelectSearchBox v-model="searchText" :placeholder="$t('enterFlavorToppingsOptionName')" @keydownEnter="search"></SelectSearchBox>
            <div class="d-flex">
                <!-- 口味加料项列表 -->
                <FlavorToppingList :list="materialItemList" :checkedItems="checkList" :is-count="isCount" @change="updateCheckList" @click="handleItemClick"></FlavorToppingList>
                <!-- 口味加料列表 -->
                <SelectableMealGrid
                    ref="SelectableMealGrid"
                    style="flex: 1"
                    :table-columns="tableColumns"
                    :grouping-data="materialOptionPrintingList"
                    :table-data="checkList"
                    :loading="listLoading"
                    @change="checkListChange"
                    @checkAll="checkAllList"
                ></SelectableMealGrid>
            </div>
            <!-- 已勾选列表 -->
            <SelectedItemsDisplay :list="checkList" @change="checkListChange" @empty="empty"></SelectedItemsDisplay>

            <div class="toasts" v-if="isShowToast">
                {{ $t('tipGroupInPrint') }}
            </div>
        </div>
    </Modal>
</template>
<script>
import SelectSearchBox from '@/views/printer/components/SelectSearchBox.vue';
import FlavorToppingList from '@/views/printer/components/FlavorToppingList.vue';
import { material_options_printing_list } from '@/api/modules/product';
import { material_printing_list } from '@/api/modules/printer';
import { mapState } from 'vuex';
import SelectableMealGrid from '@/views/product/charging/components/SelectableMealGrid.vue';
import SelectedItemsDisplay from '@/views/printer/components/SelectedItemsDisplay.vue';

export default {
    name: 'FlavorSelectionModal',
    components: { SelectedItemsDisplay, SelectableMealGrid, SelectSearchBox, FlavorToppingList },
    props: {
        isCount: {
            type: Boolean,
            default: false
        },
        flavorGroupingList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            //  搜索文本
            searchText: '',
            visible: false,
            // 口味加料选项列表
            materialOptionPrintingList: [],
            // 口味加料库列表
            materialItemList: [],
            // 表格数据
            tableColumns: [
                { key: 'check', label: '' },
                { key: 'name', label: this.$t('flavorAdditionName') },
                { key: 'materialName', label: this.$t('relatedFlavorToppingsRepository') },
                { key: 'priceFormat', label: this.$t('cost') }
            ],
            // 选中的口味加料选项
            checkList: [],
            // 是否正在加载
            loading: false,
            // 列表loading
            listLoading: false,
            // 口味加料项Id
            materialId: null,
            // 全部口味加料列表
            allMaterialOptionPrintingList: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        isShowToast() {
            let num = 0;
            this.checkList.map((item) => {
                const data = this.flavorGroupingList.filter((obj) => obj.id == item.materialId);
                if (data.length) {
                    num++;
                }
            });
            return num != 0;
        }
    },
    methods: {
        async open(checkList, isInitAllCheck = true) {
            this.loading = true;
            this.visible = true;

            try {
                const [res1] = await Promise.allSettled([this.getMaterialOptionsPrintingList(), this.getMaterialPrintingList()]);
                this.allMaterialOptionPrintingList = res1.value;

                if (checkList.length > 0 || !isInitAllCheck) {
                    this.checkList = checkList.map((item) => {
                        item.check = true;
                        item.priceFormat = this.handlePrice(item.price);
                        return item;
                    });
                } else {
                    this.checkList = this.materialOptionPrintingList;
                }

                this.updateMaterialItemList(this.checkList);
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        confirm() {
            this.$emit('confirm', this.checkList);
            this.close();
        },
        close() {
            this.searchText = '';
            this.visible = false;
        },
        // 获取口味加料选项列表
        async getMaterialOptionsPrintingList(materialId = null) {
            try {
                const data = {
                    // 是否包含已删除未发布数据（线上存在数据）
                    isContainDel: true,
                    materialId,
                    // 口味加料库选项名称
                    name: this.searchText,
                    merchantId: this.merchantDetail.merchantId
                };
                const res = await material_options_printing_list(data);

                this.materialOptionPrintingList = res.map((item) => {
                    item.check = true;
                    item.priceFormat = this.handlePrice(item.price);
                    return item;
                });
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        // 获取口味加料库列表
        async getMaterialPrintingList() {
            try {
                const data = {
                    // 口味加料库选项名称
                    materialOptionName: '',
                    merchantId: this.merchantDetail.merchantId
                };
                const res = await material_printing_list(data);
                this.materialItemList = res;
            } catch (error) {
                console.log(error);
            }
        },
        // 全选口味加料或取消全选口味加料
        checkAllList(check, list) {
            // 是否选中分组
            // if (this.materialId) {
            let newList = this.checkList.filter((item) => item.materialId !== this.materialId);
            // 全选添加到新的列表中
            if (check) {
                newList.push(...list);
            } else {
                newList = newList.filter((newItem) => !this.materialOptionPrintingList.some((item) => item.materialId === newItem.materialId));
            }
            this.checkList = Array.from(new Set(newList));
            this.updateMaterialItemList(this.checkList);
            // 找到对应的分组修改选中状态
            // this.materialItemList = this.materialItemList.map((item) => {
            //     const flag = this.checkList.some((checkItem) => item.id === checkItem.materialId);
            //     // if (flag) {
            //     //     return { ...item, check, indeterminate: false };
            //     // }
            //     return item;
            // });

            // } else {
            //     // 没有选中分组，直接使用口味加料项列表
            //     this.materialItemList = this.materialItemList.map((item) => ({ ...item, check, indeterminate: false }));
            //     this.checkList = list;
            // }
        },
        // 清空选中的口味加料
        empty() {
            this.checkList = [];
            // 更新分组状态
            this.updateMaterialItemList(this.checkList);
        },
        handlePrice(price) {
            return `$${Number(price) / 100}`;
        },
        // 搜索框搜索事件
        search() {
            this.listLoading = true;
            this.getMaterialOptionsPrintingList(this.materialId).finally(() => {
                this.listLoading = false;
            });
        },
        // 更新口味加料分类项
        updateMaterialItemList(checkList) {
            // 提取出所有子项的 materialId，生成一个新的数组
            const childChecks = checkList.filter((item) => item.check).map((item) => item.materialId);

            this.materialItemList = this.materialItemList.map((item) => {
                const num = childChecks.filter((id) => id === item.id).length;
                // 更新选中状态
                item.check = item.num > 0 && num === item.num;
                item.indeterminate = !item.check && num > 0 && num < item.num;
                return item;
            });
        },
        async updateCheckList(check, current) {
            await this.handleItemClick(current.id);
            const currentArr = this.allMaterialOptionPrintingList
                // 筛选出分类下的餐品
                .filter((item) => item.materialId === current.id)
                // 将分类下的餐品选中状态同步
                .map((item) => {
                    item.check = check;
                    return item;
                });

            // 将分类id组成一个新的数组
            const filterIdArr = currentArr.map((item) => item.id);
            // 筛选出已选中列表中不是当前分类下的餐品
            const filterCheck = this.checkList.filter((item) => !filterIdArr.includes(item.id));
            // 合并筛选出的餐品并筛选出选中餐品
            this.checkList = filterCheck.concat(currentArr).filter((item) => item.check);
        },
        handleItemClick(materialId) {
            this.materialId = materialId;
            this.listLoading = true;
            this.getMaterialOptionsPrintingList(materialId).finally(() => {
                this.listLoading = false;
            });
        },
        checkListChange(list, changeItem) {
            // 找到改变项在选中列表中的索引
            const index = this.checkList.findIndex((item) => item.id === changeItem.id);

            // 找到相同的口味加料就删除
            if (index !== -1) {
                this.checkList.splice(index, 1);
            } else {
                // 没有找到相同的口味加料,那么就添加
                this.checkList.push(changeItem);
            }

            // 更新分组状态
            this.updateMaterialItemList(this.checkList);
        }
    }
};
</script>
<style scoped lang="scss">
.toasts {
    background-color: #fef9ee;
    line-height: 40px;
    text-align: center;
}
</style>
