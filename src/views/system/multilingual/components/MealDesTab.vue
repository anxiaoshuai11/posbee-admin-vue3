<template>
    <div class="mt-2 px-2">
        <b-table-simple v-if="showTable">
            <b-thead>
                <th v-for="(header, index) in  tableColumns" :key="index" class="color999">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="table-middle align-middle">{{ header.name }}</div>
                        <div v-if="header.name !== $t('defalutContent')">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(header)">{{ $t('inputDefaultLang')
                                    }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(header)">{{ $t('empty')
                                    }}</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </th>
            </b-thead>
            <b-tbody>
                <b-tr v-for="(item, index) in  tableData" :key="item.keyId">
                    <template v-for="(header, index) in  tableColumns">
                        <td v-if="header.name !== $t('defalutContent')">
                            <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]"
                                rules="max:800">
                                <b-form-textarea size="sm" v-model="item[header.id]"
                                @blur="onKeyup(item.keyId, header.id, item[`${header.id}_id`], item[header.id], invalid)">
                                </b-form-textarea>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </td>
                        <td v-else>
                            <div class="d-flex widthandBreak">
                                <div>{{ item.description }}</div>
                                <el-popover width="200" :title="$t('relatedMeal')"
                                    v-if="spancellNum(tableData)[item.description] && spancellNum(tableData)[item.description] > 1"
                                    placement="top" trigger="hover">
                                    <div v-for="(el, index) in spanCellPath(item.paths)" :key="index"
                                        :data-id="curUpdateKey" class="text-primary mb-1">{{ el }}</div>
                                    <div slot="reference" class="popover-icon ml-8"></div>
                                </el-popover>
                            </div>
                        </td>
                    </template>
                </b-tr>
            </b-tbody>
        </b-table-simple>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

    </div>
</template>

<script>
import {
    language_meal_des_list, // 餐品描述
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
    beforeDestroy() {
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
                    name: this.queryParams?.mealname || '',
                    description: this.queryParams?.mealdes || ''
                },
                ...this.pageVO
            }

            language_meal_des_list(data).then(res => {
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
                        obj.description = item.description //餐品描述
                        obj.keyId = item.id //餐品id
                        obj.paths = item.paths // 关联餐品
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
        onKeyup(rowId, colId, cellId, val, invalid) {
            if (invalid || !val) {
                return
            }
            if (cellId) {
                let data = {
                    id: cellId,
                    keyId: rowId,
                    keyType: 4,
                    languageId: colId,
                    merchantId: this.userInfo.merchantId,
                    value: val
                }
                langue_cell_update(data).then(res => {
                    // this.getList();
                })
            } else {
                let data = {
                    keyId: rowId,
                    keyType: 4,
                    languageId: colId,
                    merchantId: this.userInfo.merchantId,
                    value: val
                }
                langue_cell_create(data).then(res => {
                    // this.getList();
                })
            }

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
                        keyType: 4,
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
                        keyType: 4,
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
            let val = arr.filter(el => el.description !== '')
            val.forEach(item => {
                if (obj[item.description]) {
                    obj[item.description]++
                } else {
                    obj[item.description] = 1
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

.widthandBreak {
    width: 20rem;
    word-wrap: break-word;
    word-break: break-all;
}
</style>