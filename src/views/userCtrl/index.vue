<template>
    <div class="flex-column justify-content-between">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t('userCtrl') }}</h2>
            </div>
            <b-button variant="primary" @click="add">{{ $t('addUser') }}</b-button>
        </div>
        <div class="listTab">
            <div :class="{ activeTab: tab == 1 }" @click="switchTab(1)">{{ $t('userList') }}</div>
            <div :class="{ activeTab: tab == 2 }" @click="switchTab(2)">{{ $t('leaveManage') }}</div>
        </div>
        <div v-loading="loading">
            <p-table ref="filterTable" :data="list" style="width: 100%" max-height="650">
                <p-table-column :label="$t('nickName')" prop="nickName"></p-table-column>
                <p-table-column :label="$t('employeeRole')">
                    <template slot-scope="scope">
                        {{ scope.row.roleName }}
                        <i class="el-icon-warning-outline" @click="openDialog(scope.row)"></i>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('mobile')" prop="mobile"></p-table-column>
                <p-table-column :label="$t('email')" prop="email"></p-table-column>
                <p-table-column :label="$t('hourlyWage')" prop="hourlyWage">
                    <template slot-scope="{ row }">
                        <div>${{ divide100(row.hourlyWage) }}/h</div>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('sendState')">
                    <template slot-scope="scope">
                        <div>{{ scope.row.status == 1 || scope.row.status == 4 ? $t('normal') : scope.row.status == 2 ? $t('leaveManage') : $t('notIn') }}</div>
                    </template>
                </p-table-column>

                <p-table-column :label="$t('actions')">
                    <template slot-scope="scope">
                        <el-button type="text" @click="edit(scope.row)" v-if="scope.row.status != 2">{{ $t('edit') }}</el-button>
                        <el-button type="text" v-if="(scope.row.status == 1 || scope.row.status == 4) && scope.row.level != 1" @click="resignation(scope.row)">{{ $t('handleResignation') }}</el-button>
                        <el-button type="text" v-if="scope.row.status == 2 || scope.row.status == 0 || scope.row.status == 3" @click="delAction(scope.row)">{{ $t('delMsg') }}</el-button>
                    </template>
                </p-table-column>
            </p-table>
            <el-dialog :title="dialog.title" :visible.sync="dialogVisible" width="30%">
                <span>{{ dialog.content }}</span>
                <span slot="footer" class="dialog-footer">
                    <el-button @click="dialogVisible = false">{{ $t('cancel') }}</el-button>
                    <el-button type="primary" @click="dialogConfirm">{{ $t('confirmBtn') }}</el-button>
                </span>
            </el-dialog>
            <!-- 查看权限 -->
            <el-dialog :title="selectedRoleName + ' ' + $t('Permissions')" :visible.sync="roleDialog" width="800px">
                <Role disabled title="FrontStation" :permissionList="permissionList" :roleList="frontStationRoleList" :boxStyle="{ background: 'none', margin: 0, padding: 0, width: '100%' }" />
                <Role
                    disabled
                    :title="$t('merchantPortal')"
                    :permissionList="merchantManagePermissionList"
                    :roleList="merchantManageRoleList"
                    :boxStyle="{ background: 'none', margin: 0, padding: 0, width: '100%' }"
                />
                <Role
                    disabled
                    title="Front Manager APP"
                    :permissionList="frontManagerPermissionList"
                    :roleList="frontManagerRoleList"
                    :boxStyle="{ background: 'none', margin: 0, padding: 0, width: '100%' }"
                />
                <span slot="footer" class="dialog-footer">
                    <el-button type="primary" @click="roleDialog = false">{{ $t('gotIt') }}</el-button>
                </span>
            </el-dialog>
        </div>
    </div>
</template>

<script>
import { get_user_list, send_msg, edit_user, delete_user } from '@/api/modules/employee';
import { divide100 } from '@/utils/calculate.js';
import { mapState } from 'vuex';
import Role from './components/role.vue';
export default {
    components: {
        Role
    },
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
            loading: false,
            tab: 1,
            roleDialog: false,
            selectedList: [],
            selectedRoleName: ''
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'permissionList', 'frontManagerPermissionList', 'merchantManagePermissionList', 'roleList']),
        // 过滤出 FrontStation 权限
        frontStationRoleList() {
            return this.selectedList.filter((ruleItem) => this.permissionList.some((item) => item.value == ruleItem.value));
        },
        // 过滤出商家后台权限
        merchantManageRoleList() {
            return this.selectedList.filter((ruleItem) => this.merchantManagePermissionList.some((item) => item.value == ruleItem.value));
        },
        // 过滤出 Front Manager APP 权限
        frontManagerRoleList() {
            return this.selectedList.filter((ruleItem) => this.frontManagerPermissionList.some((item) => item.value == ruleItem.value));
        }
    },
    mounted() {
        this.$store.dispatch('user/getPermissionList', 'MERCHANT_POWER');
        this.$store.dispatch('user/getPermissionList', 'MANAGE_APP_POWER');
        this.$store.dispatch('user/getPermissionList', 'MERCHANT_MANAGE_POWER');
        this.getList();

        this.$store.dispatch('user/getRoleList');
    },
    methods: {
        divide100,
        goBackFun() {
            this.$router.go(-1);
        },
        getList() {
            this.loading = true;
            get_user_list({
                merchantId: this.userInfo.merchantId,
                status: this.tab == 1 ? '0,1,3,4' : '2'
            })
                .then((res) => {
                    this.list = res;
                    this.loading = false;
                })
                .catch((err) => {
                    this.loading = false;
                });
        },
        add() {
            this.$router.push({
                path: '/organization/userCtrl/add'
            });
        },
        edit(item) {
            this.$store.commit('user/SET_SELECT_USER', item);
            this.$router.push({
                path: '/organization/userCtrl/edit'
            });
        },
        sendMsg(item) {
            this.loading = true;
            send_msg({
                merchantId: this.userInfo.merchantId,
                inviteAccountId: item.accountId
            })
                .then((res) => {
                    this.$message.success(this.$t('sendMsgSuccess'));
                    this.getList();
                    this.loading = false;
                })
                .catch((err) => {
                    this.loading = false;
                });
        },
        resignation(item) {
            this.dialogVisible = true;
            this.dialog.title = this.$t('dimission');
            this.dialog.content = this.$t('dimissionMessage');
            this.dialog.type = 'resignation';
            this.target = item;
        },
        delAction(item) {
            this.dialogVisible = true;
            this.dialog.title = this.$t('deleteEmployee');
            this.dialog.content = this.$t('deleteEmployeeMsg');
            this.dialog.type = 'deleteEmployee';
            this.target = item;
        },
        dialogConfirm() {
            if (this.dialog.type == 'resignation') {
                edit_user({
                    merchantId: this.userInfo.merchantId,
                    accountId: this.target.accountId,
                    status: 2
                }).then((res) => {
                    this.$message.success();
                    this.dialogVisible = false;
                    this.getList();
                });
            } else {
                delete_user({
                    merchantId: this.userInfo.merchantId,
                    accountId: this.target.accountId
                }).then((res) => {
                    this.$message.success();
                    this.dialogVisible = false;
                    this.getList();
                });
            }
        },
        switchTab(type) {
            this.tab = type;
            this.getList();
        },
        openDialog(row) {
            // 这传row.xxx
            this.selectedRoleName = row.roleName;
            const target = this.roleList.filter((item) => {
                return item.roleId == row.roleId;
            })[0];
            try {
                this.selectedList = JSON.parse(target.rule);
            } catch (e) {
                this.selectedList = [];
            }
            this.roleDialog = true;
        }
    }
};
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

.listTab {
    display: flex;
    width: 100%;
    background-color: #fff;
    padding: 10px;
    font-size: 16px;
    margin-top: 20px;
    div {
        padding: 10px;
        cursor: pointer;
    }
}

.icon-active {
    width: 32px;
    height: 24px;
    margin-left: 6px;
}

.activeTab {
    color: #1684fc;
    border-bottom: 1px solid #1684fc;
}

.marketBody {
    margin-top: 10px;
}

.role-icon {
    color: #7367f0;
    cursor: pointer;
    font-size: 18px;
    margin-left: 3px;
}
</style>
