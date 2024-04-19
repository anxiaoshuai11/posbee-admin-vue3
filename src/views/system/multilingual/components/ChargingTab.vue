<template>
    <div class="mt-2 px-2">
        <b-table-simple v-if="showTable" :responsive="tableData.length >= 1">
            <b-thead>
                <th v-for="(header, index) in  tableColumns" :key="index" class="color999">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="table-middle align-middle">{{ header.name }}</div>
                        <div v-if="!defaultTableColumns.includes(header.name)">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(header,6)">{{ $t('inputDefaultLang') }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(header,6)">{{ $t('empty') }}</el-dropdown-item>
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
                            <template v-for="(header) in  tableColumns">
                                <td v-if="!defaultTableColumns.includes(header.name)">
                                    <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]"
                                        rules="max:100">
                                        <b-form-input v-model="item[header.id]" :id="item[header.id]" class="widthandBreak"
                                            @blur="onKeyup(item, header, invalid, item.type)">
                                        </b-form-input>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </td>
                                <td v-else-if="header.key === 'kitchenName'" class="d-flex widthandBreak">
                                    <div v-if="[11, 12].includes(item.type)">{{ item.kitchenName }}</div>
                                </td>
                                <td v-else>
                                    <div class="d-flex widthandBreak">
                                        <span :class="spanClassFun(item)">
                                            <span v-if="item.type === 6">{{ item.name }}</span>
                                            <span v-if="item.type === 7">{{ item.optionName }}</span>
                                        </span>
                                        <el-popover width="200" v-if="item.paths.length !== 0 && [6,7].includes(item.type)" placement="top"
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
} from '@/api/modules/language'
import { mapState } from 'vuex'
import {languageFun} from '@/mixins/multilangue/language'
export default {
    mixins: [languageFun],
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
            this.tableColumns = [
                { name: this.$t('defalutContent'), key: 'menuNamme' },
                { name: this.$t('tableKitchenName'), key: 'kitchenName' },
            ].concat(JSON.parse(JSON.stringify(res)));
            setTimeout(() => {
                this.showTable = true
            }, 100);
        },
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list', 'queryParams']),
        defaultTableColumns() {
            return [this.$t('defalutContent'), this.$t('tableKitchenName')]
        }
    },
    mounted() {
        this.getTableColumn()
        this.$bus.$on('queryList', this.getList)
    },
    beforeDestroy() {
        this.$bus.$off('queryList')
    },
    methods: {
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
                        obj.kitchenName = item.kitchenName
                        obj.type = item.type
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
        paginationFun(val) {
            this.pageVO = val
            this.getList(this.queryParams);
            this.curUpdateKey = val.pageNum;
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
