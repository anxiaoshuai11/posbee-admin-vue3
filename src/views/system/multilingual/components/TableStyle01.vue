<template>
    <div class="mt-2 px-2">
        <b-form class="pb-20" v-show="activeIndex === 2">
            <b-row>
                <b-col cols="12" lg="3" md="4">
                    <!--备注-->
                    <b-form-group label="备注" label-for="input-default">
                        <b-form-input v-model="form.keyword" placeholder="餐品名称" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4" class="d-flex align-items-center">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </b-form>

        <el-table :data="tableData" row-key="id" v-if="tableData && !!tableData.length">
            <el-table-column v-for="(item, index) in  tableColumns" :prop="item.key">
                <template #header>
                    <div class="d-flex align-items-center">
                        <div class="mr-2">{{ item.name }}</div>
                        <div v-if="item.name !== '默认内容'">
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item @click.native="handleReset(item)">填入默认语言</el-dropdown-item>
                                    <el-dropdown-item @click.native="handleEmpty(item)">清空</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </template>
                <template slot-scope="scope">
                    <b-form-input v-if="item.name !== '默认内容'" v-model="scope.row[item.id]"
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
    language_menu_list, // 菜单
    langue_cell_create, // 创建单元格字段配置
    language_colcell_remove, // 清空
    language_colcell_reset  // 重置
} from '@/api/modules/language'
import { refund_list } from '@/api/modules/order';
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
            form: {},
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            //排序类型
            sortBy: 'creatTime',
            //默认降序
            sortDesc: true,
            value: '',
            defaultTableList: []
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
            tab = [{ name: '默认内容', key: 'menuNamme' }].concat(JSON.parse(JSON.stringify(res || [])));
            this.tableColumns = tab;
        },
    },
    mounted() {
        this.getTableColumn()
        this.$on('query', function () {
            console.log('>>>>我是谁');
        })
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
        getList(val) {
            this.queryParams = val
            let data = {
                condition: {
                    merchantId: this.userInfo.merchantId,
                    name: val?.meunname || ''
                },
                ...this.pageVO
            }
            language_menu_list(data).then(res => {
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
                keyType: 1,
                languageId: colId,
                merchantId: this.userInfo.merchantId,
                value: val
            }
            langue_cell_create(data).then(res => {
                this.$message.success()
            })

        },
        paginationFun(val) {
            this.pageVO = val
            this.getList(this.queryParams);
        },
        handleEmpty(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: `确认要清空【${val.name}】输入框内容？`,
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 1,
                        languageId: val.id
                    }
                    console.log(data, '清空哪一列');
                    language_colcell_remove(data).then(res => {
                        this.$message.success()
                        this.getList()
                    })
                },
            })

        },
        handleReset(val) {
            console.log(val, 'val??');
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: `【${val.name}】确认要填入默认语言？`,
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false, })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        keyType: 1,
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

<style lang="scss" scoped>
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

.tableBox .current-row .el-input+span {
    display: none;
}
</style>