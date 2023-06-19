<template>
    <div class="mt-2 px-2">
        <validation-observer ref="dineInput">
            <el-table :data="tableData" row-key="id" v-if="showTable">
                <el-table-column v-for="(item, index) in  tableColumns" :prop="item.key">
                    <template #header>
                        <div class="d-flex align-items-center">
                            <div class="mr-2">{{ item.name }}</div>
                            <div v-if="item.name !== 'key'">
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
                        <validation-provider v-if="item.name !== 'key'" #default="{ errors }" name="field"
                            :vid="scope.row[item.id]" rules="max:50">
                            <b-form-input v-model="scope.row[item.id]"
                                @keyup.enter.native="onKeyup(scope.row.keyId, item.id, scope.row[`${item.id}_id`], scope.row[item.id])">
                            </b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div v-else>{{ scope.row.name }}</div>

                    </template>
                </el-table-column>
            </el-table>
        </validation-observer>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

    </div>
</template>

<script>
import {
    language_dingstyle_list, // 餐品描述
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
            this.tableColumns = [{ name: 'key', key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res)));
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
        getList() {
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    parentId: 1
                },
                ...this.pageVO
            }
            language_dingstyle_list(data).then(res => {
                if (res) {
                    this.totalRows = res.total

                    let h_group = this.grouded(this.tableColumns, 'id')
                    let tableList = [];
                    res.list.forEach(item => {
                        let obj = {};
                        for (let i in h_group) {
                            obj[i] = ''
                        };
                        obj.name = item.name; // 就餐方式名称
                        obj.keyId = item.id // 就餐方式id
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
            this.$refs.chargingInput.validate().then(success => {
                if (!success) {
                    return
                }
                if (cellId) {
                    let data = {
                        id: cellId,
                        keyId: rowId,
                        keyType: 8,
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
                        keyType: 8,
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
            this.getList();
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmEmptyContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 8,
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
                        keyType: 8,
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

<style lang="scss" scoped></style>