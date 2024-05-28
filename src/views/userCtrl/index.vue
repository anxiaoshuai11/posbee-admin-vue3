<template>
    <div class="flex-grow-1 flex-column justify-content-between">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round"
                        stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t("userCtrl") }}</h2>
            </div>
            <b-button variant="primary" @click="add">{{ $t("addUser") }}</b-button>
        </div>
        <div v-loading="loading" class="default-card marketBody">
            <el-table ref="filterTable" :data="list" style="width: 100%;" height="680" max-height="680"
                :header-cell-style="{ background: '#f3f2f7' }" @sort-change="sortChange">
                <el-table-column :label="$t('employeeName')" prop="name" align="center">

                </el-table-column>
                <el-table-column :label="$t('employeeRole')" prop="roleName" align="center">

                </el-table-column>
                <el-table-column :label="$t('mobile')" prop="mobile" align="center">

                </el-table-column>
                <el-table-column :label="$t('email')" prop="email" align="center">

                </el-table-column>
                <el-table-column :label="$t('sendState')" align="center">
                    <template slot-scope="scope">
                        <div>{{ scope.row.status == 1 ? $t('normal') : scope.row.status == 2 ? $t('leaveManage') : $t('notIn')
                            }}</div>
                    </template>
                </el-table-column>

                <el-table-column :label="$t('actions')" align="center">
                    <template slot-scope="scope">
                        <el-button type="text" 
                            @click="edit(scope.row)">{{ scope.row.status ==2 ? $t('view'):$t('edit') }}</el-button>
                        <el-button type="text" v-if="scope.row.status == 0" @click="sendMsg(scope.row)">{{ $t('SMS')
                            }}</el-button>
                        <el-button type="text" v-if="scope.row.status == 1 && scope.row.level!=1" @click="resignation(scope.row)">{{
                $t('handleResignation') }}</el-button>
                        <el-button type="text" v-if="scope.row.status == 2" @click="delAction(scope.row)">{{
                $t('delMsg') }}</el-button>
                        <el-button type="text" v-if="scope.row.status == 2" @click="sendMsg(scope.row)">{{
                            $t('reinvite') }}</el-button>

                    </template>
                </el-table-column>
            </el-table>

            <el-dialog :title="dialog.title" :visible.sync="dialogVisible" width="30%" :before-close="handleClose">
                <span>{{dialog.content}}</span>
                <span slot="footer" class="dialog-footer">
                    <el-button @click="dialogVisible = false">{{ $t('cancel') }}</el-button>
                    <el-button type="primary" @click="dialogConfirm">{{ $t('confirmBtn') }}</el-button>
                </span>
            </el-dialog>
            <!-- <div class="marketFooter">
                <el-pagination background layout=" prev, pager, next,sizes" :total="tableData.total"
                    :page-sizes="[10, 25, 50, 100]" :current-page.sync="searchParam.pageNum"
                    :page-size.sync="searchParam.pageSize" @current-change="search"
                    @size-change="search"></el-pagination>
            </div> -->
        </div>
    </div>
</template>

<script>
import { get_user_list, send_msg,edit_user,delete_user } from '@/api/modules/employee'
import {debounceFun} from '@/utils/tools'
import { mapState } from 'vuex'
export default {
    data() {
        return {
            list: [],
            dialogVisible: false,
            target: {},
            dialog: {
                title: '',
                content: '',
                type: ''
            },
            loading: false
        }
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getList()
        this.$store.dispatch('user/getPinValue')
        this.$store.dispatch('user/getRoleList')
    },
    methods: {
        goBackFun() {
            this.$router.go(-1)
        },
        getList() {
            this.loading = true
            get_user_list({
                merchantId: this.userInfo.merchantId,
                status: '0,1,2'
            }).then(res => {
                this.list = res
                this.loading = false
            }).catch(err=>{
                this.loading = false
            })
        },
        add() {
            this.$router.push({
                path: '/organization/userCtrl/add'
            })
        },
        edit(item) {
            this.$store.commit('user/SET_SELECT_USER', item)
            this.$router.push({
                path: '/organization/userCtrl/edit'
            })
        },
        sendMsg(item) {
            this.loading = true
            send_msg({
                merchantId: this.userInfo.merchantId,
                inviteAccountId: item.accountId
            }).then(res => {
                this.$message.success(this.$t('sendMsgSuccess'))
                this.getList()
                this.loading = false
            }).catch(err=>{
                this.loading = false
            })
        },
        resignation(item) {
            this.dialogVisible = true
            this.dialog.title = this.$t('dimission')
            this.dialog.content = this.$t('dimissionMessage')
            this.dialog.type = 'resignation'
            this.target = item
        },
        delAction(item) {
            this.dialogVisible = true
            this.dialog.title = this.$t('deleteEmployee')
            this.dialog.content = this.$t('deleteEmployeeMsg')
            this.dialog.type = 'deleteEmployee'
            this.target = item
        },
        dialogConfirm() {
            if(this.dialog.type == 'resignation') {
                edit_user({
                    merchantId: this.userInfo.merchantId,
                    accountId: this.target.accountId,
                    status: 2
                }).then(res =>{
                    this.$message.success()
                    this.dialogVisible = false
                    this.getList()
                })
            }else {
                delete_user({
                    merchantId: this.userInfo.merchantId,
                    accountId: this.target.accountId,
                }).then(res =>{
                    this.$message.success()
                    this.dialogVisible = false
                    this.getList()
                })
            }
        }
    }
}
</script>
<style scoped lang="scss">
.cursor-pointer {
    display: flex;

    .title {
        font-weight: bold;
        margin-top: 5px;
        font-size: 24px;
    }
}

.icon-active {
    width: 32px;
    height: 24px;
    margin-left: 6px;
}

.marketBody {
    margin-top: 10px
}
</style>