<template>
    <div class="mt-2 px-2">
        <validation-observer ref="mealInput">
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
                        <validation-provider v-if="item.name !== $t('defalutContent')" #default="{ errors }" name="field" :vid="scope.row[item.id]" rules="max:100">
                            <b-form-input v-model="scope.row[item.id]"
                                @keyup.enter.native="onKeyup(scope.row.keyId, item.id, scope.row[`${item.id}_id`], scope.row[item.id])">
                            </b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div v-else class="d-flex">
                            {{ scope.row.name }}
                            <el-popover width="250"
                                v-if="spancellNum(tableData)[scope.row.name] && spancellNum(tableData)[scope.row.name] > 1"
                                placement="top" trigger="hover">
                                <h6> {{ langReplace($t('showRelated'), String(spanCellPath(scope.row.paths).length)) }}</h6>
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
    language_meal_list, // 餐品名称
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update,
    language_colcell_remove,
    language_colcell_reset
} from '@/api/modules/language'
import { mapState, mapActions } from 'vuex'
export default {
    props: {

    },
    data() {
        return {
            tableColumns: [],
            tableData: [],
            totalRows: 0,
            form: {},
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            curUpdateKey: '',
            showTable: true

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list']),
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
                    name: val?.mealname || '',
                    menuId: val?.menuId?.id || ''
                },
                ...this.pageVO
            }

            language_meal_list(data).then(res => {
                if (res) {
                    this.totalRows = res.total

                    let h_group = this.grouded(this.tableColumns, 'id')
                    let tableList = [];
                    res.list.forEach(item => {
                        let obj = {};
                        for (let i in h_group) {
                            obj[i] = ''
                        };
                        obj.name = item.name; // 餐品名称
                        obj.keyId = item.id  // 餐品id
                        obj.paths = item.paths // 关联的菜单分组
                        item.languageList.forEach(a => {
                            obj[String(a.languageId)] = a.value;
                            obj[String(`${a.languageId}_id`)] = a.id;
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
            this.$refs.mealInput.validate().then(success => {
                if (!success) {
                    return
                }
                if (cellId) {
                    let data = {
                        id: cellId,
                        keyId: rowId,
                        keyType: 3,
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
                        keyType: 3,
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
            this.curUpdateKey = val.pageNum
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmEmptyContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 3,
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
                        keyType: 3,
                        languageId: val.id
                    }
                    language_colcell_reset(data).then(res => {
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
::v-deep .el-table td.el-table_cell div {
    display: flex !important;
    align-items: center !important;
}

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
