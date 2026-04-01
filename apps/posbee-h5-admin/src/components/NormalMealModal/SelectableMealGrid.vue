<template>
    <b-table
        class="table-responsive table_container tab-box"
        v-loading="loading"
        :items="newTableData"
        :responsive="true"
        :fields="tableColumns"
        style="margin-bottom: 0"
        show-empty
        sticky-header
        no-border-collapse
        primary-key="id"
        no-sort-reset
        no-local-sorting
        hover
        :empty-text="$t('tableNoData')"
    >
        <!-- 表头复选框 -->
        <template #head(check)>
            <!-- <div class="d-flex justify-content-center align-items-center">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </div> -->
        </template>
        <!-- 单元格复选框 -->
        <template #cell(check)="{ item }">
            <b-form-checkbox v-model="item.check" :disabled="item.disabled || (shouldDisableCheckbox && !item.check)" @change="updateChecked(item)"></b-form-checkbox>
        </template>
        <template #cell(mealName)="{ item, index }">
            <el-tooltip class="item" effect="light" :content="item.mealName" transition="" :open-delay="450" placement="top" :manual="true" :value="item.showMealNametip">
                <div class="text-omit" @mouseenter="showTooltip(item, index, 'showMealNametip')" @mouseleave="hideTooltip(item, index, 'showMealNametip')">{{ item.mealName }}</div>
            </el-tooltip>
        </template>
        <template #cell(name)="{ item, index }">
            <el-tooltip class="item" effect="light" :content="item.name" transition="" :open-delay="450" placement="top" :manual="true" :value="item.showNametip">
                <div class="text-omit" @mouseenter="showTooltip(item, index, 'showNametip')" @mouseleave="hideTooltip(item, index, 'showNametip')">{{ item.name }}</div>
            </el-tooltip>
        </template>
        <template #cell(materialName)="{ item, index }">
            <el-tooltip class="item" effect="light" :content="item.materialName" transition="" :open-delay="450" placement="top" :manual="true" :value="item.showMaterialNametip">
                <div class="text-omit" @mouseenter="showTooltip(item, index, 'showMaterialNametip')" @mouseleave="hideTooltip(item, index, 'showMaterialNametip')">{{ item.materialName }}</div>
            </el-tooltip>
        </template>
        <template #cell(paths)="{ item, index }">
            <el-tooltip class="item" effect="light" :content="item.paths" transition="" :open-delay="450" placement="top" :manual="true" :value="item.showPathstip">
                <div class="text-omit" @mouseenter="showTooltip(item, index, 'showPathstip')" @mouseleave="hideTooltip(item, index, 'showPathstip')">{{ item.paths }}</div>
            </el-tooltip>
        </template>
    </b-table>
</template>
<script>
export default {
    name: 'SelectableMealGrid',
    props: {
        isSigle: {
            type: Boolean,
            default: false
        },
        tableColumns: {
            type: Array,
            default: () => []
        },
        tableData: {
            type: Array,
            default: () => []
        },
        groupingData: {
            type: Array,
            default: () => []
        },
        loading: {
            type: Boolean,
            default: false
        },
        //最大可选择数量
        maxSelectNum: {
            type: Number,
            default: 99999
        },
        //当前已选择数量
        currentSelectCount: {
            type: Number,
            default: 0
        },
        // 是否显示最大选择数量
        showMaxSelectNum: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            visible: false,
            // 是否全选
            isCheckAll: false,
            // 表格数据
            newTableData: [],
            tooltipTimeouts: {} // 用来存储 setTimeout 引用
        };
    },
    computed: {
        // 如果已达到最大选择数量，未选中的复选框应该被禁用
        shouldDisableCheckbox() {
            // 如果没有启用最大数量限制，不禁用
            if (!this.showMaxSelectNum) return false;
            return this.currentSelectCount >= this.maxSelectNum && !this.isSigle;
        }
    },
    watch: {
        newTableData: {
            handler(newValue, oldValue) {
                // 更新全选状态
                this.isCheckAll = newValue.every((item) => item.check);
            },
            deep: true
        },
        groupingData: {
            handler(newValue) {
                this.newTableData = newValue;
            },
            deep: true,
            immediate: true
        },
        tableData: {
            handler(newVal) {
                this.newTableData = newVal;
            },
            deep: true
        }
    },
    methods: {
        // 全选或取消全选
        checkAllChange(check) {
            this.newTableData = this.newTableData.map((item) => {
                item.check = check;
                return item;
            });
            const list = check ? this.newTableData : [];
            this.$emit('checkAll', check, list);
        },
        updateChecked(changeItem) {
            // 如果是单选模式
            if (this.isSigle) {
                // 取消其他所有项目的选中状态
                this.newTableData.forEach((item) => {
                    if (item.id !== changeItem.id) {
                        item.check = false;
                    }
                });
            }
            this.$emit(
                'change',
                this.newTableData.filter((item) => item.check),
                changeItem
            );
        },
        showTooltip(item, index, name) {
            const timeoutKey = `${index}-${name}`;
            this.tooltipTimeouts[timeoutKey] = setTimeout(() => {
                this.$set(item, name, true);
            }, 500);
        },
        hideTooltip(item, index, name) {
            const timeoutKey = `${index}-${name}`;
            clearTimeout(this.tooltipTimeouts[timeoutKey]);
            this.$set(item, name, false);
        }
    }
};
</script>
<style scoped lang="scss">
.tab-box {
    height: 400px;
    max-height: 400px;
}

::v-deep {
    .table-b-table-default {
        height: 48px;
    }
}
.text-omit {
    width: fit-content; /* 这里是关键获取具体宽度，避免弹性盒子无限延长 */
    word-break: break-all;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1; /* 这里是超出几行省略 */
    overflow: hidden;
}
/* 自定义 Tooltip 过渡效果，确保立即隐藏 */
.el-tooltip__popper {
    transition: opacity 0s !important;
}
</style>
