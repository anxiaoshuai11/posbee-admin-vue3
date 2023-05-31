<template>
    <div class="mt-2 px-2">
        <el-table :data="tableData" row-key="id"
            :tree-props="{ children: 'childMenuLevel', hasChildren: 'childMenuLevel' }">
            <el-table-column v-for="(item, index) in  tableColumns" :prop="item.key">
                <template #header>
                    <div class="d-flex align-items-center">
                        <div class="mr-2">{{ item.name }} </div>
                        <div v-if="item.name !== '默认内容'">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(item)">填入默认语言</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(item)">清空</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </template>
                <template slot-scope="scope">
                    <b-form-input v-if="item.name !== '默认内容'" v-model="scope.row[item.id]"
                        @keyup.enter.native="onKeyup(scope.row.keyId, item.id,scope.row[`${item.id}_id`], scope.row[item.id])"></b-form-input>
                    <div v-else :class="spanClassFun(scope.row.childMenuLevel)" class="d-flex">
                        {{ scope.row.childMenuName }}

                        <el-popover title="关联菜单/分组:" width="200"
                            v-if="spancellNum(tableData)[scope.row.childMenuName] && spancellNum(tableData)[scope.row.childMenuName] > 1"
                            placement="top" trigger="hover">
                            <div v-for="(el, index) in spanCellPath(scope.row.paths)" :key="index" :data-id='curUpdateKey'
                                class="text-primary mb-1">{{ el }}</div>
                            <div slot="reference" class="popover-icon ml-8"></div>
                        </el-popover>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
    </div>
</template>

<script>
import {
    language_menu_group, // 菜单分组
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update,
    language_colcell_remove,
    language_colcell_reset
} from '@/api/modules/language'
import { mapState, mapActions } from 'vuex'
export default {

    data() {
        return {
            tableData: [],
            tableColumns: [],
            totalRows: 0,
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            curUpdateKey:''

        };
    },
    watch: {
        list(res) {
            let tab = []
            res.forEach(item => {
                item['key'] = String(item.id);
            })
            tab = [{ name: '默认内容', key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res || [])));
            this.tableColumns = tab;

        },
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list']),
    },
    mounted() {
        this.getTableColumn()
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
        getList(val) {
            this.queryParams = val
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    name: val?.menugroup || ''
                },
                ...this.pageVO
            }

            language_menu_group(data).then(res => {
                if (res) {
                    this.totalRows = res.total

                    let h_group = this.grouded(this.tableColumns, 'id')
                    let tableList = [];
                    res.list.forEach(item => {
                        let obj = {};
                        for (let i in h_group) {
                            obj[i] = ''
                        };
                        obj.paths = item.paths;
                        obj.childMenuName = item.childMenuName
                        obj.childMenuLevel = item.childMenuLevel
                        obj.keyId = item.childMenuId
                        item.languageList.forEach(a => {
                            obj[String(a.languageId)] = a.value;
                            obj[String(`${a.languageId}_id`)] = a.id
                        });
                        tableList.push(obj)
                    });
                    this.tableData = tableList
                }
            }).catch(err => {
                this.tableData = []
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
        onKeyup(rowId, colId, cellId, val) {
            if (cellId) {
                let data = {
                    id:cellId,
                    keyId: rowId,
                    keyType: 2,
                    languageId: colId,
                    merchantId: this.userInfo.merchantId,
                    value: val
                }
                langue_cell_update(data).then(res => {
                    this.$message.success()
                })
            } else {
                let data = {
                    keyId: rowId,
                    keyType: 2,
                    languageId: colId,
                    merchantId: this.userInfo.merchantId,
                    value: val
                }
                langue_cell_create(data).then(res => {
                    this.$message.success()
                })
            }


        },
        paginationFun(val) {
            this.pageVO = val
            this.getList(this.queryParams);
            this.curUpdateKey = val.pageNum
            console.log(this.curUpdateKey, '>>>');
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: `确认要清空【${val.name}】输入框内容？`,
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 2,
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
                content: `【${val.name}】确认要填入默认语言？`,
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 2,
                        languageId: val.id
                    }
                    language_colcell_reset(data).then(res => {
                        this.getList()
                    })
                },
            })

        },
        spanClassFun(childMenuLevel) {
            return childMenuLevel === 2 ? 'pl-40' : childMenuLevel === 3 ? 'pl-80' : ''
        },
        spancellNum(arr) {
            console.log(arr, '翻页触发了吗');
            const obj = {}
            arr.forEach(item => {
                if (obj[item.childMenuName]) {
                    obj[item.childMenuName]++
                } else {
                    obj[item.childMenuName] = 1
                }
                return obj
            })
            return obj
        },
        spanCellPath(val) {
            console.log(val, '翻页触发了吗--------??');

            if (!val) {
                val = []
            }
            let arr = val.map(item => {
                let str = ''
                item.map(el => {
                    return str += el + '/'
                })
                return str.substring(0, str.length - 1)
            })
            return arr
        }
    }
}


</script>

<style lang="scss" scoped>
::v-deep .el-table .cell {
    display: flex !important;
}
</style>