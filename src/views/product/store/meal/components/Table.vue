<template>
    <section>
        <div class="w-100 meal-group-title d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center">
                <span class="groupName">{{ selectedMenuName }}</span>
                <span v-show="mealList.length">({{ mealTotal }})</span>
            </div>
            <div class="d-flex" style="gap: 12px">
                <el-dropdown trigger="click" @visible-change="handleVisibleChange" ref="dropdown">
                    <el-button style="padding-right: 10px">
                        {{ $t('batchActions') }}
                        <i class="el-icon-caret-bottom"></i>
                    </el-button>
                    <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item @click.native="moveFun()">{{ $t('move') }}</el-dropdown-item>
                        <el-dropdown-item @click.native="batchDelete">{{ $t('delete') }}</el-dropdown-item>
                        <el-dropdown-item @click.native="clickEdit">{{ $t('updatePrice') }}</el-dropdown-item>
                        <el-dropdown-item @click.native="clickUpdateDes">{{ $t('updateDes') }}</el-dropdown-item>
                        <el-dropdown-item @click.native="closePopup(), ($refs.addChargingModal.visible = true)">{{ $t('setModifier') }}</el-dropdown-item>
                        <el-dropdown-item @click.native="clickModifyChan">{{ $t('modifyChannel') }}</el-dropdown-item>
                        <el-dropdown-item @click.native="clickEditSort">{{ $t('editSort') }}</el-dropdown-item>
                    </el-dropdown-menu>
                </el-dropdown>
                <b-button variant="primary" @click="addMealFun" v-if="groupsList.length">
                    <feather-icon icon="PlusIcon" size="16" />
                    {{ $t('addNewMeal') }}
                </b-button>
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn">
                    <TableSetMeal :headerType="7" :defaultColumns="defaultColumns" size="16" @change="tableHeaderChange"></TableSetMeal>
                </b-button>
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn custom-button" @click="closePopup(), ($refs.mealSortModal.visible = true)">
                    <svg width="16" height="16" viewBox="0 0 40 40" fill="none" stroke="#000000" xmlns="http://www.w3.org/2000/svg">
                        <path d="M25.5 34V6L30.5 10.322" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M15.5 6V34L10.5 29.678" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </b-button>
            </div>
        </div>

        <div class="store-table-container" @scroll="handleScroll" ref="tableContainer">
            <b-table
                class="my-table"
                :items="mealList"
                responsive="lg"
                :fields="tableColumns"
                :sort-by.sync="sortBy"
                :sort-desc.sync="sortDesc"
                show-empty
                primary-key="id"
                no-sort-reset
                no-local-sorting
                ref="table"
                hover
                :empty-text="$t('tableNoData')"
            >
                <template v-slot:head(check)>
                    <el-tooltip class="item" v-model="showTooltip" :content="`${langReplace($t('selectMealNum'), String(allTableChceked.length))}`" placement="top" :manual="true">
                        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                    </el-tooltip>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox v-model="tableChecked" :value="item.mealId"></b-form-checkbox>
                </template>
                <template #cell(image)="{ item }">
                    <div class="pictureMain" v-if="item.image">
                        <img class="picture" mode="aspectFill" :src="item.image" alt="" />
                    </div>
                </template>
                <template #cell(name)="{ item }">
                    <el-popover placement="top" v-model="item.namePopupVisible" trigger="manual" width="300">
                        <div class="editModal">
                            <div class="title">
                                {{ $t('changeMealName') }}
                            </div>
                            <div class="ipt">
                                <el-input @blur="trimNameInput" v-model="editTarge.name" style="width: 100%" />
                            </div>
                            <div class="editBtnList">
                                <b-button variant="outline-primary" class="resetBtn ws-noWrp cancel-btn" @click="closeInput(item, 'name')">{{ $t('cancel') }}</b-button>
                                <b-button variant="primary" class="ml-24" @click="confirmNameAlt">{{ $t('confirmBtn') }}</b-button>
                            </div>
                        </div>
                        <div @click="onpenEditModal(item, 'name')" slot="reference" @mouseenter="moveSeenter(item, 'name')" @mouseleave="moveOut(item, 'name')">
                            {{ item.name }}
                            <img v-if="item.nameActive" class="img" src="../../../../../assets/image/common/name_edit.png" />
                        </div>
                    </el-popover>
                </template>
                <template #cell(altName)="{ item }">
                    <el-popover placement="top" v-model="item.altNamePopupVisible" trigger="manual" width="300">
                        <div class="editModal">
                            <div class="title">
                                {{ $t('changeAltName') }}
                            </div>
                            <div class="ipt">
                                <el-input @blur="trimAltNameInput" v-model="editTarge.altName" style="width: 100%" />
                            </div>
                            <div class="editBtnList">
                                <b-button variant="outline-primary" class="resetBtn ws-noWrp cancel-btn" @click="closeInput(item, 'altName')">{{ $t('cancel') }}</b-button>
                                <b-button variant="primary" class="ml-24" @click="confirmNameAlt">{{ $t('confirmBtn') }}</b-button>
                            </div>
                        </div>
                        <div @click="onpenEditModal(item, 'altName')" slot="reference" @mouseenter="moveSeenter(item, 'altName')" @mouseleave="moveOut(item, 'altName')">
                            {{ item.altName }}
                            <img v-if="item.altNameActive" class="img" src="../../../../../assets/image/common/name_edit.png" />
                        </div>
                    </el-popover>
                </template>
                <template #cell(price)="{ item }">
                    <div>{{ setPrice(item.mealSpecificationList) }}</div>
                </template>
                <template #cell(pluId)="{ item }">
                    <div @click="$copyFun(item.pluId)">{{ item.pluId }}</div>
                </template>
                <template #cell(inventory)="{ item }">
                    <div :class="setInventory(item.mealSpecificationList, item.weightEnable) === $t('outOfStock') && 'red-text'">
                        {{ setInventory(item.mealSpecificationList, item.weightEnable) }}
                    </div>
                </template>
                <template #cell(tax)="{ item }">
                    <div :class="!item.taxNames && 'red-text'">{{ setTax(item.taxNames) }}</div>
                </template>
                <template #cell(printingSchemeNameList)="{ item }">
                    <div :class="!item.printingSchemeNameList.length && 'red-text'" style="width: 130px">{{ setPrinterScheme(item) }}</div>
                </template>
                <template #cell(actions)="{ item }">
                    <div style="width: 230px">
                        <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{ $t('edit') }}</b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="copyFun(item)">
                            {{ $t('copy') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteSingle(item)">
                            {{ $t('delete') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="moveFun(item)">
                            {{ $t('move') }}
                        </b-button>
                    </div>
                </template>
            </b-table>
        </div>
        <Pagination :tableData="mealList" :totalRows="mealTotal" @pagination="paginationFun" />
        <!--移动餐品-->
        <MoveMealModal ref="moveMealModal" :meals="meals" />
        <!--修改价格-->
        <ChangePriceModal ref="changePriceModal" />
        <!--修改描述-->
        <UpdateDesModal ref="updateDesModal" />
        <!--设置口味加料-->
        <AddChargingModal ref="addChargingModal" />
        <!--修改渠道-->
        <ModifyChannels ref="modifyChannelsModal" :channelList="channelList" @batchUpDown="batchUpDown" />
        <!--餐品排序-->
        <MealSortModal ref="mealSortModal" />
        <!--选择餐品-->
        <SelectMealModal ref="selectMealModal" :propsMenuType="1" />
        <!--渠道分类-->
        <EditSortModal ref="editSortModal" :tableChecked="tableChecked" :tabList="sortTableList" />
    </section>
</template>

<script>
import { menu_detail, meal_others_remove, meal_channel_update_batch, meal_update_name_alt, salesclass_list } from '@/api/modules/product';
import SelectMealModal from '@/views/product/components/SelectMealModal.vue';
import MoveMealModal from '@/views/product/components/MoveMealModal';
import MealSortModal from '@/views/product/components/MealSortModal.vue';
import AddChargingModal from '@/views/product/store/meal/components/AddChargingModal.vue';
import ChangePriceModal from '@/views/product/components/ChangePriceModal.vue';
import UpdateDesModal from '@/views/product/components/UpdateDesModal.vue';
import Pagination from '@/views/product/components/Pagination/index.vue';
import ModifyChannels from '@/views/product/components/ModifyChannels.vue';
import EditSortModal from '@/views/product/components/editSortModal.vue';
import { mapState } from 'vuex';
import { divide100 } from '@/utils/calculate';

export default {
    components: {
        SelectMealModal,
        MoveMealModal,
        ChangePriceModal,
        UpdateDesModal,
        AddChargingModal,
        MealSortModal,
        ModifyChannels,
        Pagination,
        EditSortModal
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['groupsList', 'menuType', 'activeGroupId']),
        ...mapState('mealList', ['mealList', 'mealTotal', 'selectedMenuName', 'mealIds', 'deleteType', 'mealKeyword', 'selectedMeals'])
    },
    data() {
        return {
            showTooltip: false,
            meals: [],
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            allTableChceked: [], //所有页面选中餐品id
            tableChecked: [], // 当前页面选中餐品id
            currentListId: [], //当前页加载的餐品id
            isCheckAll: false, // 用于存储全选复选框选中状态
            tableColumns: [
                { key: 'check', label: '' },
                { key: 'image', label: this.$t('image'), i18Label: 'image', active: true },
                { key: 'name', label: this.$t('mealName'), i18Label: 'mealName', sortable: true, active: true },
                { key: 'altName', label: 'Alt Name', i18Label: 'Alt Name', sortable: true, active: true },
                { key: 'price', label: this.$t('cost'), i18Label: 'cost', active: true },
                { key: 'pluId', label: 'PLU', i18Label: 'PLU', active: true },
                { key: 'tax', label: this.$t('tax'), i18Label: 'tax', active: true },
                { key: 'printingSchemeNameList', label: this.$t('printerScheme'), i18Label: 'printerScheme', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            //点餐渠道
            channelList: [],
            //当个名称编辑对象
            editTarge: {},
            sortTableList: []
        };
    },
    watch: {
        mealList: {
            handler(newVal) {
                this.currentListId = newVal.map((item) => item.mealId);
                this.tableChecked = this.allTableChceked.filter((mealId) => this.currentListId.includes(mealId));
            },
            immediate: true
        },
        activeGroupId: {
            async handler(newVal) {
                //切换分组时，所有选中数据清零
                this.allTableChceked = [];
                this.currentListId = [];
                this.tableChecked = [];
            }
        },
        allTableChceked: {
            handler(newVal, oldVal) {
                if (JSON.stringify(newVal) === JSON.stringify(oldVal)) return;
                this.$store.commit('mealList/SET_MEAL_IDS', newVal);
            },
            deep: true
        },
        // 监听 tableChecked 的变化
        tableChecked(newVal) {
            this.allTableChceked = this.allTableChceked.filter((mealId) => !this.currentListId.includes(mealId)); //从所有页面选中餐品中删除当前页加载的餐品id
            this.allTableChceked = this.allTableChceked.concat(newVal); //把当前页选中的餐品加入所有页面选中餐品
            this.isCheckAll = this.mealList.length && this.mealList.every((item) => this.allTableChceked.includes(item.mealId)); // 如果所有行都选中了，则全选复选框也选中

            let selectedMeals = [];
            newVal.forEach((id) => {
                // 在 mealList 中查找与当前 ID 对应的餐品对象
                const selectedMeal = this.mealList.find((meal) => meal.mealId === id);
                // 如果找到了匹配的餐品对象，则将其添加到选中的餐品数组中
                if (selectedMeal) {
                    selectedMeals.push(selectedMeal);
                }
            });
            this.$store.commit('mealList/SET_SELECTED_MEALS', selectedMeals);
            if (newVal.length) {
                this.showTooltip = true;
                this.debounceFun(() => {
                    this.showTooltip = false;
                }, 2000)();
                this.$store.commit('mealList/SET_DELETE_TYPE', 2);
            } else {
                this.showTooltip = false;
                this.$store.commit('mealList/SET_DELETE_TYPE', 1);
            }
        },
        sortDesc(newVal) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                orders: [{ column: 'name', asc: !newVal }]
            });
            this.$store.dispatch('mealList/getMealList');
        }
    },

    created() {
        this.defaultColumns = this.tableColumns;
    },

    methods: {
        //关闭弹窗
        closePopup() {
            this.mealList.map((item) => {
                this.$set(item, `namePopupVisible`, false);
                this.$set(item, `altNamePopupVisible`, false);
            });
        },
        handleVisibleChange(visible) {
            // 检查条件是否满足，不满足则阻止弹出菜单
            if (this.deleteType === 1 && visible && !this.mealIds.length) {
                this.$refs.dropdown.hide();
                this.$message.error(this.$t('selectMealFirst'));
            }
        },
        //新建餐品
        addMealFun() {
            this.closePopup();
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('mealList/SET_ACTION_POPUP', {
                visible: true,
                offline: true
            });
            this.$nextTick(() => {
                this.showTooltip = false;
            });
        },
        // 全选复选框的选中事件
        checkAllChange(checked) {
            // 设置所有行复选框的状态为与全选复选框相同
            this.tableChecked = checked ? this.mealList.map((item) => item.mealId) : [];
        },
        //翻页
        paginationFun(pagination) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', { pagination });
            this.$store.dispatch('mealList/getMealList');
        },
        //单个删除
        deleteSingle(item) {
            this.closePopup();
            this.$store.commit('mealList/SET_MEAL_IDS', [item.mealId]);
            this.$store.commit('mealList/SET_DELETE_TYPE', 1);
            this.deleteFun();
        },
        //批量删除
        batchDelete() {
            this.closePopup();
            this.$store.commit('mealList/SET_DELETE_TYPE', 2);
            this.deleteFun();
        },
        //删除
        deleteFun() {
            if (this.$permissionIntercept(this.$route.name)) return;

            let content = '';
            if (this.deleteType === 1) {
                //单个删除
                content = this.$t('confirm.delete');
            } else if (this.deleteType === 2) {
                //批量删除
                content = this.$t('confirmDelSelectMeal');
            }
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: content,
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    if (!this.mealIds.length) {
                        this.$message.error(this.$t('noFound'));
                        return;
                    }
                    showSubmitLoading(true);

                    meal_others_remove({
                        mealIds: this.mealIds,
                        menuType: this.menuType,
                        menuId: this.activeGroupId,
                        merchantId: this.merchantDetail.merchantId
                    }).then((res) => {
                        this.$store.dispatch('menuList/getGroupsList');
                        this.$store.dispatch('mealList/getMealList');
                        this.$store.dispatch('mealList/getMealNotaxCount');
                        this.$message.success();
                        showSubmitLoading(false);
                        hideModal();
                        this.$store.commit('mealList/SET_DELETE_TYPE', 1); //单个/批量删除类型清空
                    });
                },
                cancelCallback: () => {}
            });
        },
        //点击批量修改价格按钮
        clickEdit() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.closePopup();
            this.$refs.changePriceModal.visible = true;
        },

        //点击修改描述按钮
        clickUpdateDes() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.closePopup();
            this.$refs.updateDesModal.visible = true;
        },
        //编辑
        editFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.closePopup();
            this.$store.commit('mealList/SET_ACTION_POPUP', {
                visible: true,
                id: item.mealId,
                copy: false,
                offline: true
            });
            this.$nextTick(() => {
                this.showTooltip = false;
            });
        },
        //复制
        copyFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.closePopup();
            this.$store.commit('mealList/SET_ACTION_POPUP', {
                visible: true,
                id: item.mealId,
                copy: true,
                offline: true
            });
            this.$nextTick(() => {
                this.showTooltip = false;
            });
        },
        //移动
        moveFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.closePopup();
            this.meals = this.selectedMeals.length ? this.selectedMeals : [item];
            if (item) this.$store.commit('mealList/SET_MEAL_IDS', [item.mealId]);
            this.$refs.moveMealModal.visible = true;
        },
        //批量修改渠道
        clickModifyChan() {
            // 获取点餐渠道
            this.closePopup();
            menu_detail(this.activeGroupId).then((res) => {
                this.channelList = res.channelList;
                this.$refs.modifyChannelsModal.visible = true;
            });
        },
        //批量修改销售分类
        clickEditSort() {
            this.closePopup();
            this.$refs.editSortModal.visible = true;
        },
        //保存批量修改渠道
        batchUpDown(orderingChannelIds, type, showSubmitLoading) {
            showSubmitLoading(true);
            const params = {
                mealIds: this.mealIds,
                merchantId: this.merchantDetail.merchantId,
                orderingChannelIds,
                type
            };
            meal_channel_update_batch(params)
                .then(() => {
                    this.$message.success();
                    this.$store.dispatch('mealList/getMealList');
                    this.$refs.modifyChannelsModal.visible = false;
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //价格
        setPrice(list) {
            if (!list.length) {
                return '--';
            }
            let price = '';
            // 初始化最低价和最高价
            let minPrice = list[0].price;
            let maxPrice = list[0].price;
            // 遍历数组更新最低价和最高价
            list.forEach((item) => {
                if (item.price < minPrice) {
                    minPrice = item.price;
                }
                if (item.price > maxPrice) {
                    maxPrice = item.price;
                }
            });
            if (minPrice === maxPrice) {
                price = `$${Number(minPrice) / 100}`;
            } else {
                price = `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`;
            }
            return price;
        },
        //库存
        setInventory(list, weightEnable) {
            if (list.length === 1) {
                if (list[0].repertoryType === 2) {
                    //weightEnable 为1表示称重菜, 称重要除以100
                    return weightEnable === 1 ? divide100(list[0].repertoryNum) : list[0].repertoryNum;
                } else {
                    switch (list[0].repertoryType) {
                        case 1:
                            return this.$t('unLimit');
                            break;
                        case 3:
                            return this.$t('outOfStock');
                            break;
                    }
                }
            } else if (list.length > 1) {
                const repertoryType = list[0].repertoryType;
                const repertoryNum = list[0].repertoryNum;
                const hasDiffrent = list.some((item) => item.repertoryType !== repertoryType || item.repertoryNum !== repertoryNum);
                if (hasDiffrent) {
                    return '--';
                } else {
                    switch (repertoryType) {
                        case 1:
                            return this.$t('unLimit');
                            break;
                        case 2:
                            return repertoryNum;
                            break;
                        case 3:
                            return this.$t('outOfStock');
                            break;
                    }
                }
            } else {
                return '--';
            }
        },
        //税
        setTax(taxNames) {
            const names = taxNames.map((item) => this.$t(item.nameKey));
            return names.join(',') || this.$t('notSet');
        },
        //打印方案
        setPrinterScheme(item) {
            if (item.printingSchemeNameList.length) {
                if (item.mealSpecificationList.length === 1) {
                    return item.printingSchemeNameList.map((item) => item.name).join(', ');
                } else {
                    return '-';
                }
            } else {
                return this.$t('notSet');
            }
        },
        //表头改变了
        tableHeaderChange(val) {
            // this.tableColumns = val.filter(it => it.key !== 'check')
            this.tableColumns = val;
        },
        //鼠标移入事件
        moveSeenter(item, name) {
            this.$set(item, `${name}Active`, true);
        },
        //鼠标移出事件
        moveOut(item, name) {
            this.$set(item, `${name}Active`, false);
        },
        //打开编辑模态框
        onpenEditModal(item, name) {
            this.editTarge = this.deepClone(item);
            const vm = this;
            this.mealList.map((target) => {
                vm.$set(target, `namePopupVisible`, false);
                vm.$set(target, `altNamePopupVisible`, false);
                vm.$set(target, `${name}PopupVisible`, target.mealId == item.mealId);
            });
        },
        //确认修改名字\Alt Name
        confirmNameAlt() {
            const param = {
                merchantId: this.merchantDetail.merchantId,
                id: this.editTarge.mealId,
                name: this.editTarge.name,
                altName: this.editTarge.altName
            };
            meal_update_name_alt(param).then((res) => {
                this.$message.success();
                this.$store.dispatch('mealList/getMealList');
            });
        },
        //关闭按钮
        closeInput(item, name) {
            this.$set(item, `${name}PopupVisible`, false);
        },
        handleScroll() {
            // 获取所有tr滚动位置
            const rows = this.$refs.table.$el.querySelectorAll('tbody > tr');
            //获取容器
            const div = this.$refs.tableContainer.getBoundingClientRect();

            let index = this.mealList.findIndex((item) => item.mealId == this.editTarge.mealId);
            if (index > -1) {
                // 使用 getBoundingClientRect 获取行的位置
                const rect = rows[index].getBoundingClientRect();
                // 判断行是否在可视范围内
                const isInViewport = rect.top >= div.top && rect.bottom <= div.bottom;

                if (!isInViewport) {
                    this.$set(this.mealList[index], `namePopupVisible`, false);
                    this.$set(this.mealList[index], `altNamePopupVisible`, false);
                }
            }
        },
        //去掉前后空格
        trimNameInput() {
            this.editTarge.name = this.editTarge.name.trim();
        },
        //去掉前后空格
        trimAltNameInput() {
            this.editTarge.altName = this.editTarge.altName.trim();
        }
    }
};
</script>

<style lang="scss" scoped>
.meal {
    width: calc(100% - 240px);
    margin: 0 24px 0 40px;

    &-group-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }

    &-empty-area {
        width: 220px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 24px;
        .content-box {
            height: fit-content;
            text-align: center;
        }
    }
}
.groupName {
    display: inline-block;
    max-width: 318px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}
.pictureMain {
    display: flex;
    align-items: center;
    width: 36px;
    height: 36px;
    .picture {
        width: 36px;
        height: 100%;
        border-radius: 2px;
        object-fit: cover; /* 保持图片比例并覆盖容器 */
        object-position: center; /* 图片居中显示 */
    }
}

.setBg {
    height: 36px;
    width: 36px;
    background-color: #efeff2;
}

.store-table-container {
    height: calc(100vh - 450px); /* 设置最大高度 */
    overflow-y: auto; /* 垂直滚动 */
}
::v-deep .my-table {
    /* 表头固定样式 */
    thead {
        position: sticky !important;
        top: -1px !important;
        z-index: 5 !important;
    }

    .table td {
        word-wrap: break-word;
        min-width: 60px;
        max-width: 240px;
    }
    thead tr th {
        border-top: none !important;
    }
}

.red-text {
    color: red;
}

.img {
    width: 16px;
    height: 16px;
}
.editDiv {
    display: flex;
    .btnList {
        display: flex;
        min-width: 64px;
        img {
            width: 38px;
            height: 38px;
        }
    }
    .sure {
        width: 32px;
        height: 32px;
        background-color: #7d44f6;
        border: 0;
        color: #fff;
    }
    .btnClose {
        width: 32px;
        height: 32px;
        border: 1px solid #d2d2d2;
        background-color: #fff;
        color: #333;
    }
}
.editModal {
    padding: 10px;
    .ipt {
        margin-top: 9px;
        width: 100%;
    }
    .editBtnList {
        margin-top: 20px;
        text-align: right;
    }
}

.editModal::after {
    content: '';
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 10px solid #fff;
}
</style>
