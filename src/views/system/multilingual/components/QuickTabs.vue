<template>
    <div class="mt-2 px-2">
        <b-form class="pb-20" v-show="activeIndex === 2">
            <b-row>
                <b-col cols="12" lg="3" md="4">
                    <!--备注-->
                    <b-form-group :label="$t('remark')" label-for="input-default">
                        <b-form-input v-model="name" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4" class="d-flex align-items-center">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" variant="outline-primary" @click="resetList">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </b-form>
        <validation-observer ref="quickInput">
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
                        <validation-provider v-if="activeIndex === 2" #default="{ errors }" name="field" :vid="scope.row[item.id]" rules="max:50">
                            <b-form-group v-if="item.name !== $t('defalutContent')">
                                <b-form-input v-model="scope.row[item.id]"
                                    @blur="onKeyup(scope.row.keyId, item.id, scope.row[`${item.id}_id`], scope.row[item.id])">
                                </b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                            <div v-else>{{ scope.row.name }}</div>
                        </validation-provider>
                        <validation-provider v-else-if="activeIndex === 3" #default="{ errors }" name="field" :vid="scope.row[item.id]" rules="max:100">
                            <b-form-group v-if="item.name !== $t('defalutContent')">
                                <b-form-input v-model="scope.row[item.id]"
                                    @blur="onKeyup(scope.row.keyId, item.id, scope.row[`${item.id}_id`], scope.row[item.id])">
                                </b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                            <div v-else>{{ scope.row.name }}</div>
                        </validation-provider>


                    </template>
                </el-table-column>
            </el-table>
        </validation-observer>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

    </div>
</template>

<script>
import {
    language_quicktabs_list, // 快速备注 / 退款原因
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update,
    language_colcell_remove, // 清空
    language_colcell_reset  // 重置
} from '@/api/modules/language'
import { mapState, mapActions } from 'vuex'
export default {
    props: {
        activeIndex: {
            type: Number,
            dafault: null,
        },
    },
    data() {
        return {
            tableColumns: [],
            tableData: [],
            totalRows: 0,
            name: '',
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
            this.tableColumns = [{ name: this.$t('defalutContent'), key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res)));
            setTimeout(() => {
                this.showTable = true
            }, 100);
        },
        activeIndex(newVal) {
            if(newVal === 2 || newVal === 3){
                this.getTableColumn()
            }
        }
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
                    name: this.activeIndex === 2 ? this.name : '',
                    type: this.activeIndex === 3 ? 2 : 1
                },
                ...this.pageVO
            }
            language_quicktabs_list(data).then(res => {
                this.totalRows = res.total
                let h_group = this.grouded(this.tableColumns, 'id')
                let tableList = [];
                res.list.forEach(item => {
                    let obj = {};
                    for (let i in h_group) {
                        obj[i] = ''
                    };
                    obj.name = item.name;
                    obj.keyId = item.id
                    item.languageList.forEach(a => {
                        obj[String(a.languageId)] = a.value;
                        obj[String(`${a.languageId}_id`)] = a.id;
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
        onKeyup(rowId, colId, cellId, val) {
            this.$refs.chargingInput.validate().then(success => {
                if (!success) {
                    return
                }
                if (cellId) {
                    let data = {
                        id: cellId,
                        keyId: rowId,
                        keyType: 9,  // 退款原因和快速备注都是9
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
                        keyType: 9,  // 退款原因和快速备注都是9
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
                        keyType: 9,
                        languageId: val.id,
                        type: this.activeIndex === 2 ? 1 : 2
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
                        keyType: 9,
                        languageId: val.id,
                        type: this.activeIndex === 2 ? 1 : 2
                    }
                    language_colcell_reset(data).then(res => {
                        this.getList()
                    })
                },
            })

        },
        queryList() {
            this.getList()
        },
        resetList() {
            this.name = ''
        }

    }
}


</script>

<style lang="scss" scoped></style>