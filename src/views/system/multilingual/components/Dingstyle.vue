<template>
    <div class="mt-2 px-2">
        <!-- v-if="tableData && !!tableData.length" -->
        <el-table :data="tableData" row-key="id">
            <el-table-column v-for="(item, index) in  tableColumns" :prop="item.key">
                <template #header>
                    <div class="d-flex align-items-center">
                        <div class="mr-2">{{ item.name }}</div>
                        <div v-if="item.name !== 'key'">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(item.id)">{{ $t('reset')
                                    }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(item.id)">清空</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </template>
                <template slot-scope="scope">
                    <b-form-input v-if="item.name !== 'key'" v-model="scope.row[item.id]"
                        @keyup.enter.native="onKeyup(scope.row.keyId, item.id, scope.row[item.id])"></b-form-input>
                    <div v-else>{{ scope.row.name }}</div>

                </template>
            </el-table-column>
        </el-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

    </div>
</template>

<script>
import {
    language_dingstyle_list, // 餐品描述
    langue_cell_create, // 创建单元格字段配置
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

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list']),
    },
    watch: {
        list(res) {
            let tab = []
            res.forEach(item => {
                item['key'] = String(item.id);
            })
            tab = [{ name: 'key', key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res || [])));
            this.tableColumns = tab;
            console.log(tab, '表头');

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
        getList() {
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    name: ''
                },
                ...this.pageVO
            }
            language_dingstyle_list(data).then(res => {
                console.log(res,'就餐方式');
                if (res) {
                    this.totalRows = res.total

                    let h_group = this.grouded(this.tableColumns, 'id')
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
                        });
                        tableList.push(obj)
                    });
                    this.tableData = tableList
                }
            }).catch(err =>{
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
        onKeyup(rowId, colId, val) {
            let data = {
                keyId: rowId,
                keyType: 8,
                languageId: colId,
                merchantId: this.userInfo.merchantId,
                value: val
            }
            console.log(data, 'keyup');
            langue_cell_create(data).then(res => {
                this.$message.success()
            })

        },
        paginationFun(val) {
            this.pageVO = val
            this.getList();
        },
        handleEmpty(colId) {
            this.tableData = this.tableData.map(item => {
                item[colId] = ''
                return item
            })
            console.log(colId, '列id');
        },
        handleReset() {
            this.getList()
        }

    }
}


</script>

<style lang="scss" scoped>
</style>