<template>
    <div v-loading="loading">
        <validation-observer ref="tableForm" #default="{ invalid }">
            <p-table ref="dragTable" class="border-e6e6e6 w-100" :data="sortList" row-key="id" :empty-text="$t('tableNoData')" :header-cell-style="{ background: '#f3f2f7' }">
                <!-- <p-table-column :label="''" width="24" align="center">
                    <template slot-scope="scope">
                        <div class="d-flex justify-content-center align-items-center">
                            <feather-icon icon="ListIcon" size="24" :class="disabled ? '' : 'cursor-pointer'" />
                        </div>
                    </template>
                </p-table-column> -->
                <p-table-column :label="$t('minimumSpend')" width="224" align="left">
                    <template slot-scope="scope">
                        <validation-provider #default="{ errors }" :name="$t('minimumSpend') + scope.$index" rules="required">
                            <div class="d-flex flex-column justify-content-center">
                                <b-input-group>
                                    <b-input-group-prepend is-text>
                                        <div>$</div>
                                    </b-input-group-prepend>
                                    <b-form-input :value="scope.row.minimumSpendAmount" :disabled="disabled" @input="handleAmountInput(scope.$index, $event)" @keydown="handleKeyDown" />
                                </b-input-group>
                                <small class="text-danger" v-show="errors[0]">{{ $t('minimumSpend') + ' ' + $t('required') }}</small>
                            </div>
                        </validation-provider>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('getFreeItem')" align="left">
                    <template slot-scope="scope">
                        <validation-provider #default="{ errors }" :name="$t('getFreeItem') + scope.$index">
                            <div class="selectListBox d-flex align-items-center">
                                <vue-perfect-scrollbar id="group-body" class="tag-box mr-20">
                                    <el-tag
                                        class="mr-1"
                                        style="color: #4f4f4f; margin-top: 2px"
                                        v-for="tag in scope.row.assList || []"
                                        :key="tag.id"
                                        effect="plain"
                                        :closable="!disabled"
                                        @close="removeTag(scope.row, tag)"
                                    >
                                        {{ tag.name ? tag.mealName + '(' + tag.name + ')' : tag.mealName }}
                                    </el-tag>
                                </vue-perfect-scrollbar>
                            </div>
                        </validation-provider>
                    </template>
                </p-table-column>
                <p-table-column :label="''" width="144" align="center">
                    <template slot-scope="scope">
                        <div class="d-flex justify-content-center align-items-center">
                            <SubmitButton :loading="false" :disabled="disabled" class="selectListBoxButton" @click="openSelectMealModal(scope.row, scope.$index)">
                                {{ $t('normalSelect') }}
                            </SubmitButton>
                        </div>
                    </template>
                </p-table-column>
                <p-table-column :label="''" width="48" align="center">
                    <template slot-scope="scope">
                        <div class="d-flex justify-content-center align-items-center">
                            <feather-icon v-show="sortList.length > 1 && !disabled" icon="Trash2Icon" size="16" class="cursor-pointer" @click="deleteFun(scope.$index)" />
                        </div>
                    </template>
                </p-table-column>
            </p-table>
        </validation-observer>
        <b-button variant="outline-primary" class="mb-10" :disabled="disabled" @click="addMeal" v-show="sortList.length < 5">+ {{ $t('addAnother') }}</b-button>

        <!-- 右侧选择餐品 -->
        <RelevancyMealModal ref="RelevancyMealModal" @confirm="relevancyMeal" :showMaxSelectNum="true" :maxSelectNum="5"></RelevancyMealModal>
    </div>
</template>

<script>
import draggable from 'vuedraggable';
import Sortable from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import { mapState } from 'vuex';
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import RelevancyMealModal from '@/components/NormalMealModal/RelevancyMealModal.vue';
import textTag from '@/components/TextTag/TextTag.vue';
import { except100 } from '@/utils/tools';
export default {
    components: {
        draggable,
        RelevancyMealModal,
        textTag
    },
    props: {
        sortList: {
            type: Array,
            default: []
        },
        disabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            loading: false,
            currentIndex: 0,
            buyIds: [],
            sortable: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        if (!this.disabled) {
            this.$nextTick(() => {
                this.initSort(this.$refs.dragTable);
            });
        }
    },
    watch: {
        disabled(newVal) {
            if (newVal && this.sortable) {
                // 禁用时销毁拖拽实例
                this.sortable.destroy();
                this.sortable = null;
            } else if (!newVal && !this.sortable) {
                // 启用时重新初始化拖拽
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
            }
        }
    },
    methods: {
        positiveInteger,
        //初始化排序方法
        initSort(element) {
            const el = element.$el.querySelector('.el-table__body-wrapper tbody');
            this.sortable = Sortable.create(el, {
                ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                onEnd: ({ newIndex, oldIndex }) => {
                    let newList = [...this.sortList];
                    this.$emit('update:sortList', []);
                    let temp = newList[oldIndex];
                    newList.splice(oldIndex, 1);
                    newList.splice(newIndex, 0, temp);
                    this.$nextTick(() => {
                        const sorts = newList.map((item, index) => index + 1);
                        sorts.sort((a, b) => a - b);
                        let list = newList.map((item, sort) => ({ ...item, index: sorts[sort] }));
                        this.$emit('update:sortList', list);
                    });
                },
                handle: '.cursor-pointer'
            });
        },
        // 增加餐品
        addMeal() {
            let newList = [...this.sortList];
            newList.push({
                minimumSpendAmount: '',
                assIds: [],
                assList: [],
                id: Math.random()
            });
            this.$emit('update:sortList', newList);
        },
        deleteFun(index) {
            let newList = [...this.sortList];
            newList.splice(index, 1);
            this.$emit('update:sortList', newList);
        },
        // 打开餐品弹框
        async openSelectMealModal(item, index) {
            if (this.disabled) return;
            this.currentIndex = index;
            this.buyIds = item.assIds;
            const [allMealList, categories, mealList] = await this.getValues(item);
            this.$refs.RelevancyMealModal.open(this.buyIds, allMealList, categories, mealList);
        },

        // 获取分组列表数据
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                return await menu_others_list(data);
            } catch (error) {
                console.log(error);
            }
        },
        // 根据菜单分类获取餐品列表
        async getMealOthersChangeList() {
            try {
                const data = {
                    mealName: '',
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        // 数据处理
        async getValues(tar) {
            let disabledArray = [];
            this.sortList.forEach((item) => {
                console.log('item', item, tar);
                if (item.assIds !== tar.assIds) {
                    disabledArray.push(...item.assIds);
                }
            });
            console.log('disabledArray', disabledArray);
            this.loading = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                res2.value.forEach((item) => {
                    const array = [];
                    item.mealSpecificationList.map((tar) => {
                        const target = {
                            mealName: item.name,
                            priceAndSpecification: tar.name ? `${except100(tar.price)}/${tar.name}` : except100(tar.price),
                            paths: item.paths[0]?.join('/') ?? '',
                            check: this.buyIds.includes(tar.id),
                            menuId: item.menuId,
                            disabled: disabledArray.includes(tar.id),
                            ...tar
                        };
                        array.push(target);
                    });
                    item.newMealSpecificationList = array;
                    return item;
                });
                res1.value.forEach((item) => {
                    let num = 0;
                    const childSpecificationList = [];
                    item.childList = res2.value.filter((val) => val.menuId === item.menuId);
                    item.childList.map((tar) => {
                        num += tar.newMealSpecificationList.length;
                        childSpecificationList.push(...tar.newMealSpecificationList);
                    });
                    item.childLength = num;
                    item.childSpecificationList = childSpecificationList;
                    return item;
                });
                const array = [];
                res2.value.map((item) => {
                    array.push(...item.newMealSpecificationList);
                });
                return [res2.value, res1.value, array];
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        // 右侧餐品选择
        relevancyMeal(selectList) {
            if (this.currentIndex === undefined || this.currentIndex === null) {
                console.error('currentIndex is not set');
                return;
            }
            let newList = [...this.sortList];
            if (!newList[this.currentIndex]) {
                console.error('Invalid currentIndex:', this.currentIndex);
                return;
            }
            let valueList = selectList.map((it) => it.id);
            this.$set(newList[this.currentIndex], 'assIds', valueList);
            this.$set(newList[this.currentIndex], 'assList', selectList || []);
            this.$emit('update:sortList', newList);
        },
        removeTag(item, tag) {
            if (this.disabled) return;
            let newList = [...this.sortList];
            // 使用 id 来查找对应的项，而不是对象引用比较
            const index = newList.findIndex((it) => it.assIds === item.assIds);
            if (index === -1) {
                console.error('Item not found');
                return;
            }
            console.log('index', index, newList, item, tag);
            const currentItem = newList[index];
            let assList = [...(currentItem.assList || [])];
            // 使用 id 来查找要删除的 tag，而不是对象引用比较
            const tagIndex = assList.findIndex((t) => t.id === tag.id);
            if (tagIndex > -1) {
                assList.splice(tagIndex, 1);
                this.$set(newList[index], 'assList', assList);
                this.$set(
                    newList[index],
                    'assIds',
                    assList.map((it) => it.id)
                );
                this.$emit('update:sortList', newList);
            }
        },
        // 校验
        validate() {
            return new Promise((resolve, reject) => {
                this.$refs.tableForm.validate().then((success) => {
                    resolve(success);
                });
            });
        },
        // 阻止非数字字符的输入（键盘事件）
        handleKeyDown(event) {
            // 允许的控制键：退格、删除、Tab、Esc、Enter、方向键等
            const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

            // 允许 Ctrl/Cmd + A, C, V, X (全选、复制、粘贴、剪切)
            if (event.ctrlKey || event.metaKey) {
                if (['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) {
                    return true;
                }
            }

            // 如果是控制键，允许
            if (allowedKeys.includes(event.key)) {
                return true;
            }

            // 只允许数字和小数点
            if (!/[\d.]/.test(event.key)) {
                event.preventDefault();
                return false;
            }

            const input = event.target;
            const currentValue = input.value || '';
            const selectionStart = input.selectionStart || 0;
            const selectionEnd = input.selectionEnd || 0;

            // 计算输入后的值（考虑选中的文本会被替换）
            const beforeSelection = currentValue.substring(0, selectionStart);
            const afterSelection = currentValue.substring(selectionEnd);
            const newValue = beforeSelection + event.key + afterSelection;

            // 如果输入的是小数点，检查是否已经存在小数点
            if (event.key === '.') {
                // 如果新值中已经有小数点，或者原值中有小数点且选中的文本不包含小数点
                if (newValue.split('.').length > 2 || (currentValue.includes('.') && !currentValue.substring(selectionStart, selectionEnd).includes('.'))) {
                    event.preventDefault();
                    return false;
                }
            }

            // 如果输入的是数字，检查是否已经达到2位小数限制
            if (/[\d]/.test(event.key)) {
                if (newValue.includes('.')) {
                    const decimalPart = newValue.split('.')[1];
                    // 如果小数部分超过2位，阻止继续输入数字
                    if (decimalPart && decimalPart.length > 2) {
                        event.preventDefault();
                        return false;
                    }
                }
            }

            return true;
        },
        // 处理金额输入限制：只能输入正数，最大两位小数，最大值为99999.99，输入英文无效
        handleAmountInput(index, value) {
            // 验证索引有效性
            if (index < 0 || index >= this.sortList.length) {
                return;
            }

            let formattedValue = '';
            if (value === '' || value === null || value === undefined) {
                formattedValue = '';
            } else {
                // 移除非数字和小数点的字符（包括负号、英文等）
                formattedValue = String(value).replace(/[^\d.]/g, '');

                // 处理多个小数点的情况，只保留第一个
                const parts = formattedValue.split('.');
                if (parts.length > 2) {
                    formattedValue = parts[0] + '.' + parts.slice(1).join('');
                }

                // 限制小数位数最多两位
                if (parts.length === 2 && parts[1].length > 2) {
                    formattedValue = parts[0] + '.' + parts[1].substring(0, 2);
                }

                // 转换为数字并检查最大值和正数限制
                const numValue = parseFloat(formattedValue);
                if (!isNaN(numValue)) {
                    // 确保是正数（不能为负数或0）
                    if (numValue < 0) {
                        formattedValue = '';
                    } else if (numValue > 99999.99) {
                        formattedValue = '99999.99';
                    }
                }
            }

            // 创建新数组并更新对应项，确保每个对象都是新的引用
            let newList = this.sortList.map((item, idx) => {
                if (idx === index) {
                    return {
                        ...item,
                        minimumSpendAmount: formattedValue
                    };
                }
                return { ...item };
            });
            // 通过 emit 更新父组件数据，触发响应式更新
            this.$emit('update:sortList', newList);
        }
    }
};
</script>

<style lang="scss" scoped>
.mb-10 {
    margin-bottom: 10px;
}
.h-24vh {
    height: 60vh;
}

.selectListBox {
    display: flex;
    align-items: center;
}

.selectListBoxButton {
    height: 40px;
    width: 134px;
}

// 确保表格单元格对齐
::v-deep .el-table {
    th,
    td {
        vertical-align: middle !important;
    }

    th {
        padding: 0.75rem 0;
    }

    td {
        padding: 0.75rem 0 !important;
    }

    // 确保输入组在单元格中垂直居中
    .input-group {
        display: flex;
        align-items: center;
    }

    .cell {
        word-break: normal;
    }

    // 确保标签区域垂直居中
    .selectListBox {
        display: flex;
        align-items: center;
        min-height: 40px;
    }

    // 确保标签容器垂直居中
    .tag-box {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        align-content: center;
    }

    // 确保 validation-provider 内容垂直居中
    .selectListBox {
        width: 100%;
    }

    // 确保美元符号框与输入框高度一致
    .input-group {
        .input-group-prepend {
            height: 38px; // 与Bootstrap Vue输入框默认高度一致
            display: flex;
            align-items: center;

            &.is-text {
                height: 38px;
            }

            div {
                height: 100%;
                display: flex;
                align-items: center;
                padding: 0 0.75rem;
            }
        }

        .form-control {
            height: 38px;
        }
    }
}
</style>
