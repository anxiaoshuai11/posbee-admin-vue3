<template>
    <div class="mt-2 px-2">
        <b-table-simple v-if="showTable" :responsive="tableData.length >= 1">
            <b-thead>
                <th v-for="(header, index) in tableColumns" :key="index" class="color999">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="mr-2">{{ header.name }}</div>
                        <div v-if="header.name !== 'key'">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(header, 8)">{{ $t('inputDefaultLang') }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(header, 8)">{{ $t('empty') }}</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </th>
            </b-thead>
            <b-tbody>
                <!-- item.keyId: 第一列默认内容的id
                    header.id: 表头的语言 语言id
                    item[`${header.id}_id`]: 已创建的单元格的语言id
                    item[header.id]: 输入框内容
                    invalid: 是否合法
                 -->
                <b-tr v-for="(item, index) in tableData" :key="item.keyId">
                    <template v-for="(header, index) in tableColumns">
                        <td v-if="header.name !== 'key'">
                            <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]" rules="max:50">
                                <b-form-input v-model="item[header.id]" class="widthandBreak" @blur="onKeyup(item, header, invalid, 8)"></b-form-input>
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
    language_dingstyle_list // 餐品描述
} from '@/api/modules/language';
import { mapState } from 'vuex';
import { languageFun } from '@/mixins/multilangue/language';
export default {
    mixins: [languageFun],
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
        ...mapState('user', ['merchantDetail']),
        ...mapState('system', ['list'])
    },
    watch: {
        list(res) {
            this.showTable = false;
            this.tableColumns = [{ name: 'key', key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res)));
            setTimeout(() => {
                this.showTable = true;
            }, 100);
        }
    },
    mounted() {
        this.getTableColumn();
    },
    methods: {
        //列表
        getList() {
            let data = {
                condition: {
                    merchantId: this.merchantDetail.merchantId,
                    parentId: 1
                },
                ...this.pageVO
            };
            language_dingstyle_list(data)
                .then((res) => {
                    if (res) {
                        this.totalRows = res.total;

                        let h_group = this.grouded(this.tableColumns, 'id');
                        let tableList = [];
                        res.list.forEach((item) => {
                            let obj = {};
                            for (let i in h_group) {
                                obj[i] = '';
                            }
                            obj.name = item.name; // 就餐方式名称
                            obj.keyId = item.id; // 就餐方式id
                            item.languageList.forEach((a) => {
                                obj[String(a.languageId)] = a.value;
                                obj[String(`${a.languageId}_id`)] = a.id;
                            });
                            tableList.push(obj);
                        });
                        this.tableData = tableList;
                    }
                })
                .catch((err) => {
                    this.tableData = [];
                });
        },
        paginationFun(val) {
            this.pageVO = val;
            this.getList();
        }
    }
};
</script>

<style lang="scss" scoped></style>
