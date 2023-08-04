<template>
    <div class="mt-2 px-2">
            <el-table :data="tableData" row-key="id" v-if="showTable">
                <el-table-column v-for="(item, index) in  tableColumns" :prop="item.key">
                    <template #header>
                        <div class="d-flex align-items-center">
                            <div class="mr-2">{{ item.name }}</div>
                            <div v-if="item.name !== $t('defalutContent')">
                                <el-dropdown trigger="click">
                                    <span class="el-dropdown-link">
                                        <feather-icon icon="MoreVerticalIcon" size="16"
                                            class="text-body align-middle mr-25" />
                                    </span>
                                    <el-dropdown-menu slot="dropdown">
                                        <el-dropdown-item @click.native="handleReset(item)">{{ $t('inputDefaultLang')
                                        }}</el-dropdown-item>
                                        <el-dropdown-item @click.native="handleEmpty(item)">{{ $t('empty')
                                        }}</el-dropdown-item>
                                    </el-dropdown-menu>
                                </el-dropdown>
                            </div>
                        </div>
                    </template>
                    <template slot-scope="scope">
                        <!-- scope.row.keyId: 第一列默认内容id
                        item.id： 语言id
                        scope.row[`${item.id}_id`]：已创建的单元格的语言id
                        scope.row[item.id])：输入框内容
                        invalid:  是否合法
                     -->
                        <validation-provider v-if="item.name !== $t('defalutContent')" #default="{ errors, invalid }" name="field"
                            :vid="scope.row[item.id]" rules="max:100">
                            <b-form-input v-model="scope.row[item.id]"
                                @blur="onKeyup(scope.row.keyId, item.id, scope.row[`${item.id}_id`], scope.row[item.id], invalid)"></b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div v-else>{{ scope.row.name }} </div>
                    </template>
                </el-table-column>
            </el-table>
        
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

    </div>
</template>

<script>
import {
    language_menu_list, // 菜单
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update, // 修改单元格字段
    language_colcell_remove, // 清空
    language_colcell_reset  // 重置
} from '@/api/modules/language'
import { mapState, mapActions } from 'vuex'
export default {
    data() {
        return {
            tableColumns: [],
            tableData: [],
            totalRows: 0,
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            showTable: true
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list', 'queryParams']),
    },
    watch: {
        list(res) {
            this.showTable = false
            this.tableColumns = [{ name: this.$t('defalutContent'), key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res)));
            setTimeout(() => {
                this.showTable = true
            }, 100);
        },
    },
    mounted() {
        this.getTableColumn()
        this.$bus.$on('queryList', this.getList)
    },
    beforeDestroy(){
        this.$bus.$off('queryList')
    },
    methods: {
        ...mapActions('system', ['getLanguageList']),

        // 表头
        getTableColumn() {
            this.getLanguageList(this.userInfo.merchantId).then((res) => {
                this.getList();
            })
        },
        //列表
        getList() {
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    name: this.queryParams?.meunname || ''
                },
                ...this.pageVO
            }
            language_menu_list(data).then(res => {
                this.totalRows = res.total

                let h_group = this.grouded(this.tableColumns || [], 'id')
                let tableList = [];
                res.list.forEach(item => {
                    let obj = {};
                    for (let i in h_group) {
                        obj[i] = ''  // 把值设为 ''
                    };
                    obj.name = item.name;
                    obj.keyId = item.id
                    item.languageList.forEach(a => {
                        obj[String(a.languageId)] = a.value;
                        obj[String(`${a.languageId}_id`)] = a.id
                    });
                    tableList.push(obj)
                });
                this.tableData = tableList
            })
        },
        grouded(arr, type) {
            let b = arr.reduce((result, item) => {
                const key = item[type];
                if (!result[key]) {
                    result[key] = []
                }
                result[key].push(item)
                return result
            })
            return b
        },
        onKeyup(rowId, colId, cellId, val, invalid) {
                if (invalid) {
                    return
                }
                if (cellId) { //修改
                    let data = {
                        id: cellId,
                        keyId: rowId,
                        keyType: 1,
                        languageId: colId,
                        merchantId: this.userInfo.merchantId,
                        value: val
                    }
                    langue_cell_update(data).then(res => {
                        this.$message.success()
                        this.getList();
                    })
                } else { // 新增
                    let data = {
                        keyId: rowId,
                        keyType: 1,
                        languageId: colId,
                        merchantId: this.userInfo.merchantId,
                        value: val
                    }
                    langue_cell_create(data).then(res => {
                        this.$message.success()
                        this.getList();
                    })
                }
        },
        paginationFun(val) {
            this.pageVO = val
            this.getList(this.queryParams);
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmEmptyContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 1,
                        languageId: val.id
                    }
                    language_colcell_remove(data).then(res => {
                        this.$message.success()
                        this.getList()
                    })
                },
            })

        },
        handleReset(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmInputContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 1,
                        languageId: val.id
                    }
                    language_colcell_reset(data).then(res => {
                        this.getList()
                    })
                },
            })

        }

    }
}


</script>

<style lang="scss" scoped>
.tableBox {
    margin-bottom: 20px;
}

/* 通过显隐控制input框的状态 */
.tableBox .el-input {
    display: none;
}

.tableBox .current-row .el-input {
    display: block;
}

.tableBox .current-row .el-input+span {
    display: none;
}
</style>
