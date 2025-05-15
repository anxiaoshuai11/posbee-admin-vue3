<template>
    <div class="mt-2 px-2">
        <b-table-simple hover v-if="showTable" :responsive="tableData.length >= 1">
            <b-thead>
                <th v-for="(header, index) in tableColumns" :key="index" class="color999">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="table-middle align-middle">{{ header.name }}</div>
                        <div v-if="!defaultTableColumns.includes(header.name)">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(header, 3)">{{ $t('inputDefaultLang') }}</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(header, 3)">{{ $t('empty') }}</el-dropdown-item>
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
                <b-tr v-for="(item, tIndex) in tableData" :key="item.keyId + tIndex">
                    <template v-for="header in tableColumns">
                        <td v-if="!defaultTableColumns.includes(header.name)" class="widthandBreak">
                            <validation-provider #default="{ errors, invalid }" name="field" :vid="item[header.id]" rules="max:100">
                                <b-form-input v-trim v-model="item[header.id]" @blur="onKeyup(item, header, invalid, item.type)"></b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </td>
                        <td v-else-if="header.key === 'kitchenName'" class="widthandBreak">
                            <div class="d-flex" v-if="item.type === 10">
                                <div>{{ item.kitchenName }}</div>
                            </div>
                        </td>
                        <td v-else class="widthandBreak">
                            <div class="d-flex" v-if="item.type === 3">
                                <div>{{ item.name }}</div>
                                <div v-if="item.paths && item.paths.length" style="width: 2.4rem" :id="`meal-${item.keyId}`" class="popover-icon ml-8"></div>
                            </div>
                        </td>
                    </template>
                    <b-popover v-if="item.paths && item.paths.length" :target="`meal-${item.keyId}`" triggers="hover" placement="right">
                        <div class="tip-title">{{ $t('relateMenuAndGroup') }}</div>
                        <div class="tip-content">
                            <div class="d-flex liner" v-if="item.paths[0][0]">
                                <span>{{ $t('menu') }}:</span>
                                <div class="light">
                                    <div>{{ item.paths[0][0] }}</div>
                                </div>
                            </div>
                            <div class="d-flex liner" v-if="item.paths[0][1]">
                                <span>{{ $t('group') }}:</span>
                                <div class="light" v-for="(path, pIndex) in item.paths" :key="pIndex">
                                    <div>{{ item.paths[0][1] }}</div>
                                </div>
                            </div>
                        </div>
                    </b-popover>
                </b-tr>
            </b-tbody>
        </b-table-simple>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
    </div>
</template>

<script>
import {
    language_meal_list // 餐品名称
} from '@/api/modules/language';
import { mapState } from 'vuex';
import { languageFun } from '@/mixins/multilangue/language';
export default {
    props: {},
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
            curUpdateKey: '',
            showTable: true
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list', 'queryParams']),
        defaultTableColumns() {
            return [this.$t('defalutContent'), this.$t('tableKitchenName')];
        }
    },
    watch: {
        list(res) {
            this.showTable = false;
            this.tableColumns = [
                { name: this.$t('defalutContent'), key: 'menuNamme' },
                { name: this.$t('tableKitchenName'), key: 'kitchenName' }
            ].concat(JSON.parse(JSON.stringify(res)));
            setTimeout(() => {
                this.showTable = true;
            }, 100);
        }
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
                    name: this.queryParams?.mealname || '',
                    menuId: this.queryParams?.menuId?.id || '',
                    kitchenName: this.queryParams?.kitchenName || ''
                },
                ...this.pageVO
            };

            language_meal_list(data)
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
                            obj.name = item.name; // 餐品名称
                            obj.keyId = item.id; // 餐品id
                            obj.paths = item.paths; // 关联的菜单分组
                            //3为餐品名称，10为厨房名称
                            obj.type = item.type;
                            obj.kitchenName = item.kitchenName;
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
        spancellNum(arr) {
            const obj = {};
            arr.forEach((item) => {
                if (obj[item.name]) {
                    obj[item.name]++;
                } else {
                    obj[item.name] = 1;
                }
                return obj;
            });
            return obj;
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .el-table td.el-table_cell div {
    display: flex !important;
    align-items: center !important;
}

.tip-title {
    color: gray;
}
.tip-content {
    .liner {
        padding-top: 10px;
    }
    .light {
        color: #7367f0;
    }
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

.tableBox .current-row .el-input + span {
    display: none;
}
</style>
