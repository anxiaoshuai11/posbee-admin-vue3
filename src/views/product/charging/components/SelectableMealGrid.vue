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
            <div class="d-flex justify-content-center align-items-center">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </div>
        </template>
        <!-- 单元格复选框 -->
        <template #cell(check)="{ item }">
            <b-form-checkbox v-model="item.check" @change="updateChecked(item)"></b-form-checkbox>
        </template>
        <template #cell(name)="{ item }">
            <el-tooltip class="item" effect="light" :content="item.name" placement="top">
                <div class="text-omit">{{ item.name }}</div>
            </el-tooltip>
        </template>
        <template #cell(materialName)="{ item }">
            <el-tooltip class="item" effect="light" :content="item.materialName" placement="top">
                <div class="text-omit">{{ item.materialName }}</div>
            </el-tooltip>
        </template>
        paths
        <template #cell(paths)="{ item }">
            <el-tooltip class="item" effect="light" :content="item.paths" placement="top">
                <div class="text-omit">{{ item.paths }}</div>
            </el-tooltip>
        </template>
    </b-table>
</template>
<script>
export default {
    name: 'SelectableMealGrid',
    props: {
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
        }
    },
    data() {
        return {
            visible: false,
            // 是否全选
            isCheckAll: false,
            // 表格数据
            newTableData: []
        };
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
                this.newTableData = newValue.map((item) => {
                    return {
                        ...item,
                        // 根据 tableData 更新 check 状态
                        check: this.tableData.some((value) => value.id === item.id)
                    };
                });
            },
            deep: true
        },
        tableData: {
            handler(newVal) {
                this.newTableData = this.newTableData.map((item) => {
                    const findVal = newVal.find((val) => val.id === item.id);
                    if (findVal) {
                        item.check = findVal.check;
                    } else {
                        item.check = false;
                    }
                    return item;
                });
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
            this.$emit(
                'change',
                this.newTableData.filter((item) => item.check),
                changeItem
            );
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
</style>
