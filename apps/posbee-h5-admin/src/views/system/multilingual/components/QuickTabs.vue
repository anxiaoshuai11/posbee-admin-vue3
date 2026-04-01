<template>
    <div class="mt-2 px-2">
        <b-form class="pb-20">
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

        <b-table-simple v-if="showTable" :responsive="tableData.length >= 1">
            <b-thead>
                <th v-for="(header, index) in tableColumns" :key="index" class="color999">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="mr-2">{{ header.name }}</div>
                        <div v-if="header.name !== $t('defalutContent')">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(header)">{{ $t('inputDefaultLang') }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(header)">{{ $t('empty') }}</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </th>
            </b-thead>
            <b-tbody>
                <b-tr v-for="(item, index) in tableData" :key="item.keyId">
                    <template v-for="(header, index) in tableColumns">
                        <td v-if="header.name !== $t('defalutContent')">
                            <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]" rules="max:50">
                                <b-form-input
                                    v-model="item[header.id]"
                                    class="widthandBreak"
                                    @blur="onKeyup(item, item.keyId, header.id, item[`${header.id}_id`], item[header.id], invalid)"
                                ></b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </td>
                        <td v-else>
                            <div class="widthandBreak">{{ item.name }}</div>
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
    language_quicktabs_list, // 快速备注 / 退款原因
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update,
    language_colcell_remove, // 清空
    language_colcell_reset // 重置
} from '@/api/modules/language';
import { mapState, mapActions } from 'vuex';
export default {
    props: {
        activeIndex: {
            type: Number,
            dafault: null
        }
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
        ...mapState('user', ['merchantDetail']),
        ...mapState('system', ['list'])
    },
    watch: {
        list(res) {
            this.showTable = false;
            this.tableColumns = [{ name: this.$t('defalutContent'), key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res)));
            setTimeout(() => {
                this.showTable = true;
            }, 100);
        }
    },
    mounted() {
        this.getTableColumn();
    },
    methods: {
        ...mapActions('system', ['getLanguageList']),

        // 表头
        getTableColumn() {
            this.getLanguageList(this.merchantDetail.merchantId).then((res) => {
                this.getList();
            });
        },
        //列表
        getList() {
            let data = {
                condition: {
                    merchantId: this.merchantDetail.merchantId,
                    name: this.name,
                    type: 1
                },
                ...this.pageVO
            };
            language_quicktabs_list(data).then((res) => {
                this.totalRows = res.total;
                let h_group = this.grouded(this.tableColumns, 'id');
                let tableList = [];
                res.list.forEach((item) => {
                    let obj = {};
                    for (let i in h_group) {
                        obj[i] = '';
                    }
                    obj.name = item.name;
                    obj.keyId = item.id;
                    item.languageList.forEach((a) => {
                        obj[String(a.languageId)] = a.value;
                        obj[String(`${a.languageId}_id`)] = a.id;
                    });
                    tableList.push(obj);
                });
                this.tableData = tableList;
            });
        },
        grouded(arr, type) {
            let b = arr.reduce((result, item) => {
                const key = item[type];
                if (!result[key]) {
                    result[key] = [];
                }
                result[key].push(item);
                return result;
            });
            return b;
        },
        onKeyup(item, rowId, colId, cellId, val, invalid) {
            if (invalid) {
                return;
            }
            if (cellId) {
                let data = {
                    id: cellId,
                    keyId: rowId,
                    keyType: 9, // 退款原因和快速备注都是9
                    languageId: colId,
                    merchantId: this.merchantDetail.merchantId,
                    value: val
                };
                langue_cell_update(data).then((res) => {
                    // this.getList();
                });
            } else {
                let data = {
                    keyId: rowId,
                    keyType: 9, // 退款原因和快速备注都是9
                    languageId: colId,
                    merchantId: this.merchantDetail.merchantId,
                    value: val ?? ''
                };
                langue_cell_create(data).then((res) => {
                    let obj = {
                        ...item,
                        [`${colId}_id`]: res.data
                    };
                    Object.assign(item, obj);
                    console.log('Object.assign====', item, res);
                });
            }
        },
        paginationFun(val) {
            this.pageVO = val;
            this.getList();
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmEmptyContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false });
                    let data = {
                        merchantId: this.merchantDetail.merchantId,
                        keyType: 9,
                        languageId: val.id,
                        type: 1
                    };
                    language_colcell_remove(data).then((res) => {
                        this.$message.success();
                        this.getList();
                    });
                }
            });
        },
        handleReset(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmInputContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false });
                    let data = {
                        merchantId: this.merchantDetail.merchantId,
                        keyType: 9,
                        languageId: val.id,
                        type: 1
                    };
                    language_colcell_reset(data).then((res) => {
                        this.getList();
                    });
                }
            });
        },
        queryList() {
            this.getList();
        },
        resetList() {
            this.name = '';
        }
    }
};
</script>

<style lang="scss" scoped></style>
