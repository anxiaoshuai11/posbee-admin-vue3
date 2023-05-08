<template>
    <div class="mt-2 px-2">
        <el-table :data="tableData" row-key="id" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
            <el-table-column v-for="(item, index) in  tableColumns" :prop="item.prop">
                <template #header>
                    <div class="d-flex align-items-center">
                        <div class="mr-2">{{ item.label }}</div>
                        <div>
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item>{{ $t('reset') }}</el-dropdown-item>
                                    <el-dropdown-item>清空</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </template>
                <template slot-scope="scope">
                    <b-form-input v-if="item.label !== '默认名称'" v-model="scope.row[item.prop]"></b-form-input>
                    <div v-else>{{ scope.row[item.prop] }}</div>
                </template>
            </el-table-column>
        </el-table>

    </div>
</template>

<script>
export default {
   
    data() {
        return {
            tableData: [
                {
                    id: 1,
                    date: '杯型',
                    name: '王小虎',
                    address: '上海市普陀区金沙江路 1518 弄',
                    children: [
                        {
                            id: 31,
                            date: '小杯',
                            name: '王小虎',
                            address: '上海市普陀区金沙江路 1519 弄',
                        },
                        {
                            id: 32,
                            date: '中杯',
                            name: '王小虎',
                            address: '上海市普陀区金沙江路 1519 弄',
                        },

                    ]
                },
                {
                    id: 2,
                    date: '分量',
                    name: '王小虎',
                    address: '上海市普陀区金沙江路 1518 弄',
                    children: [
                        {
                            id: 33,
                            date: '小份',
                            name: '王小虎',
                            address: '上海市普陀区金沙江路 1519 弄',
                        },

                    ]
                },
            ],
            tableColumns: [
                { prop: "date", label: "默认名称" },
                { prop: "name", label: "语言名称" },
                { prop: "date", label: "语言名称" },
                { prop: "date", label: "语言名称" },
                { prop: "date", label: "语言名称" },
            ]

        };
    },
}


</script>

<style lang="scss" scoped>
::v-deep .el-table .cell{
    display: flex !important;
}
</style>