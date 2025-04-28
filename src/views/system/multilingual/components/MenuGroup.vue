<template>
    <div class="mt-2 px-2">
        <b-table-simple v-if="showTable" :responsive="tableData.length >= 1">
            <b-thead>
                <th v-for="(header, index) in tableColumns" :key="index" class="color999">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="table-middle align-middle">{{ header.name }}</div>
                        <div v-if="header.name !== $t('defalutContent')">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(header, 2)">{{ $t('inputDefaultLang') }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(header, 2)">{{ $t('empty') }}</el-dropdown-item>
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
                        <td v-if="header.name !== $t('defalutContent')">
                            <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]" rules="max:100">
                                <b-form-input v-trim v-model="item[header.id]" class="widthandBreak" @blur="onKeyup(item, header, invalid, 2)"></b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </td>
                        <td v-else>
                            <div :class="spanClassFun(item.childMenuLevel)" class="d-flex widthandBreak">
                                <div>{{ item.childMenuName }}</div>
                                <el-popover
                                    :title="$t('relateMenuAndGroup')"
                                    width="200"
                                    v-if="spancellNum(tableData)[item.childMenuName] && spancellNum(tableData)[item.childMenuName] > 1"
                                    placement="top"
                                    trigger="hover"
                                >
                                    <div v-for="(el, index) in spanCellPath(item.paths)" :key="index" :data-id="curUpdateKey" class="text-primary mb-1">{{ el }}</div>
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
    language_menu_group // 菜单分组
} from '@/api/modules/language';
import { mapState } from 'vuex';
import { languageFun } from '@/mixins/multilangue/language';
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
            showTable: true
        };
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
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list', 'queryParams'])
    },
    mounted() {
        this.getTableColumn();
        this.$bus.$on('queryList', this.getList);
    },
    beforeDestroy() {
        this.$bus.$off('queryList');
    },
    methods: {
        //列表
        getList() {
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    menuId: this.queryParams?.menuId?.id || '',
                    name: this.queryParams?.menugroup || ''
                },
                ...this.pageVO
            };

            language_menu_group(data)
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
                            obj.paths = item.paths;
                            obj.childMenuName = item.childMenuName;
                            obj.childMenuLevel = item.childMenuLevel;
                            obj.keyId = item.childMenuId;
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
            this.getList(this.queryParams);
            this.curUpdateKey = val.pageNum;
        },
        spanClassFun(childMenuLevel) {
            return childMenuLevel === 2 ? 'pl-32' : childMenuLevel === 3 ? 'pl-60' : childMenuLevel === 4 ? 'pl-90' : '';
        },
        spancellNum(arr) {
            const obj = {};
            arr.forEach((item) => {
                if (obj[item.childMenuName]) {
                    obj[item.childMenuName]++;
                } else {
                    obj[item.childMenuName] = 1;
                }
                return obj;
            });
            return obj;
        },
        spanCellPath(val) {
            if (!val) {
                val = [];
            }
            let arr = val.map((item) => {
                let str = '';
                item.map((el) => {
                    return (str += el + '/');
                });
                return str.substring(0, str.length - 1);
            });
            return arr;
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .el-table__expand-icon {
    display: none !important;
}

::v-deep .el-table td.el-table__cell div[data-v-15a50b3f] {
    display: flex !important;
    align-items: center !important;
}
</style>
