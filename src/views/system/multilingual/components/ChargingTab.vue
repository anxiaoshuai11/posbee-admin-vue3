<template>
    <div class="mt-2 px-2" v-cloak>
        <validation-observer ref="chargingInput">
            <el-table :data="tableData" row-key="rowId" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
                default-expand-all v-if="showTable">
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
                        <validation-provider v-if="item.name !== $t('defalutContent')" #default="{ errors }" name="field"
                            :vid="scope.row[item.id]" rules="max:100">
                            <b-form-input v-model="scope.row[item.id]"
                                @keyup.enter.native="onKeyup(scope.row.keyId, item.id, scope.row.optionId, scope.row[`${item.id}_id`], scope.row[item.id])">
                            </b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div v-else> {{ scope.row.name }}

                            <el-popover width="250"
                                v-if="spancellNum(tableData)[scope.row.name] && spancellNum(tableData)[scope.row.name] > 1"
                                placement="top" trigger="hover">
                                <!-- 关联了{{ spanCellPath(scope.row.paths).length }}个菜单分组:  -->
                                <h6 class="pt-1">{{ langReplace($t('showRelated'),
                                    String(spanCellPath(scope.row.paths).length)) }}</h6>
                                <div v-for="(el, index) in spanCellPath(scope.row.paths)" :key="index"
                                    :data-id="curUpdateKey" class="text-primary mb-1">{{ el }}</div>
                                <div slot="reference" class="popover-icon ml-8"></div>
                            </el-popover>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
        </validation-observer>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
    </div>
</template>

<script>
import {
    language_charge_list, // 口味加料库
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update,
    language_colcell_remove, // 清空
    language_colcell_reset  // 重置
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
            curUpdateKey: '',
            showTable: true

        };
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
            this.queryParams = val;
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    name: val?.chargename || ''
                },
                ...this.pageVO
            }
            language_charge_list(data).then(res => {
                if (res) {
                    this.totalRows = res.total
                    let dataInfo = {}
                    res.list.forEach(item => {
                        let { id, name, languageList, paths } = item
                        if (!dataInfo[id]) {
                            dataInfo[id] = {
                                id,
                                name,
                                languageList,
                                children: [],
                                paths
                            }
                        }
                        if (item.optionId) {
                            dataInfo[id].children.push(item)
                        }

                    })
                    let list = Object.values(dataInfo)
                    let h_group = this.grouded(this.tableColumns, 'id')
                    let tableList = [];
                    list.forEach(item => {
                        let obj = {};
                        for (let i in h_group) {
                            obj[i] = ''
                        };
                        obj.name = item.name; // 口味加料库名称
                        obj.keyId = item.id // 口味加料库id
                        obj.paths = item.paths // 关联
                        obj.rowId = Date.now() + (Math.random() * 3 + 1) // 树形节点id
                        obj.children = []
                        item.languageList.forEach(a => {
                            obj[String(a.languageId)] = a.value;
                            obj[String(`${a.languageId}_id`)] = a.id;
                        });

                        item.children.forEach(cc => {
                            let ob = {}
                            for (let i in h_group) {
                                ob[i] = ''
                            };
                            ob.name = cc.optionName; // 选项集名称
                            ob.optionId = cc.optionId // 选项集id
                            ob.paths = cc.paths
                            ob.rowId = Date.now() + (Math.random() * 2 + 1)
                            cc.languageList.forEach(a => {
                                ob[String(a.languageId)] = a.value;
                                ob[String(`${a.languageId}_id`)] = a.id;
                            });
                            obj.children.push(ob)
                        })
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
        onKeyup(rowId, colId, optionId, cellId, val) {
            this.$refs.chargingInput.validate().then(success => {
                if (!success) {
                    return
                }
                if (cellId) {
                    let data = {
                        id: cellId,
                        keyId: rowId ? rowId : optionId,
                        keyType: optionId ? 7 : 6,
                        languageId: colId,
                        merchantId: this.userInfo.merchantId,
                        value: val
                    }
                    langue_cell_update(data).then(res => {
                        this.$message.success()
                    })
                } else {
                    let data = {
                        keyId: rowId ? rowId : optionId,
                        keyType: optionId ? 7 : 6,
                        languageId: colId,
                        merchantId: this.userInfo.merchantId,
                        value: val
                    }
                    langue_cell_create(data).then(res => {
                        this.$message.success()
                    })
                }
            })

        },
        paginationFun(val) {
            this.pageVO = val
            this.getList(this.queryParams);
            this.curUpdateKey = val.pageNum;
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmEmptyContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 6,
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
                        keyType: 6,
                        languageId: val.id
                    }
                    language_colcell_reset(data).then(res => {
                        this.$message.success()
                        this.getList()
                    })
                },
            })

        },
        spancellNum(arr) {
            const obj = {}
            arr.forEach(item => {
                if (obj[item.name]) {
                    obj[item.name]++
                } else {
                    obj[item.name] = 1
                }
                return obj
            })
            return obj
        },
        spanCellPath(val) {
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

::v-deep .el-table__expand-icon {
    display: none !important;
}

::v-deep .el-table td.el-table_cell div {
    display: flex !important;
    align-items: center !important;
}



[v-cloak] {
    display: none !important;
}
</style>