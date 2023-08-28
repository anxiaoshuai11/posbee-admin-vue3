<template>
    <div class="mt-2 px-2">
        <b-table-simple v-if="showTable" :responsive="tableData.length >= 1">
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
                <template v-for="item in  tableData">
                    <template>
                        <tr>
                            <template v-for="(header, index) in  tableColumns">
                                <td v-if="header.name !== $t('defalutContent')">
                                    <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]"
                                        rules="max:100">
                                        <b-form-input v-model="item[header.id]" :id="item[header.id]" class="widthandBreak"
                                            @blur="onKeyup(item, header, invalid)">
                                        </b-form-input>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </td>
                                <td v-else>
                                    <div class="d-flex widthandBreak">
                                        <span :class="spanClassFun(item)">{{ item.optionName ? item.optionName : item.name }}</span>
                                        <el-popover width="200" v-if="item.paths.length !== 0" placement="top"
                                            trigger="hover">
                                            <h6 class="pt-1">{{ langReplace($t('showRelatedMeal'),
                                                String(item.paths.length)) }}</h6>

                                            <div v-for="(el, index) in item.paths" :key="index" :data-id="curUpdateKey"
                                                class="text-primary mb-1">{{ el[0] }}</div>
                                            <div slot="reference" class="popover-icon ml-8"></div>
                                        </el-popover>
                                    </div>
                                </td>
                            </template>
                        </tr>
                    </template>
                </template>
            </b-tbody>
        </b-table-simple>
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
            showTable: true,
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
        ...mapState('system', ['list', 'queryParams']),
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
                    name: this.queryParams?.chargename || ''
                },
                ...this.pageVO
            }
            language_charge_list(data).then(res => {
                if (res) {
                    this.totalRows = res.total
                    let h_group = this.grouded(this.tableColumns, 'id')
                    let tableList = []
                    res.list.forEach(item =>{
                        let obj = {}
                        for (let key in h_group) {
                            obj[key] = ''
                        }
                        obj.name = item.name // 口味加料库
                        obj.optionName = item.optionName // 口味加料选项
                        obj.keyId = item.optionId ? item.optionId : item.id
                        obj.paths = item.paths 
                        item.languageList.forEach(a =>{
                            obj[String(a.languageId)] = a.value;
                            obj[String(`${a.languageId}_id`)] = a.id
                        })
                        tableList.push(obj)
                    })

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
        // item.keyId, header.id, item[`${header.id}_id`], item[header.id], invalid,1
        onKeyup(item, header, invalid) {
            let cellId = item[`${header.id}_id`], val = item[header.id]
            if (invalid || !item[header.id]) {
                return
            }
            if (cellId) {
                let data = {
                    id: cellId,
                    keyId: item.keyId,
                    keyType: item.optionName ? 7 : 6,
                    languageId: header.id,
                    merchantId: this.userInfo.merchantId,
                    value: val
                }
                langue_cell_update(data).then(res => {
                    // this.getList();
                })
            } else {
                let data = {
                    keyId: item.keyId,
                    keyType:  item.optionName ? 7 : 6,
                    languageId:  header.id,
                    merchantId: this.userInfo.merchantId,
                    value: val
                }
                langue_cell_create(data).then(res => {
                    this.getList();
                })
            }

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
        spanClassFun(item) {
            return item.optionName ? 'pl-40' : ''
        }
    }
}


</script>

<style lang="scss" scoped>
::v-deep .el-table__expand-icon {
    display: none !important;
}

::v-deep .el-table td.el-table__cell div[data-v-7fe58283] {
    display: flex !important;
    align-items: center !important;
}
</style>