<template>
    <div class="">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t('roleCtrl') }}</h2>
            </div>
            <b-button variant="primary" @click="edits">{{ $t('addRole') }}</b-button>
        </div>
        <el-table class="tables" :data="list" max-height="650" :header-cell-style="{ background: '#f3f2f7' }">
            <el-table-column align="center" prop="name" :label="$t('role')"></el-table-column>
            <el-table-column align="center" prop="note" :label="$t('describle')" min-width="300"></el-table-column>
            <el-table-column :label="$t('userCount')">
                <template slot-scope="scope">
                    <div class="userCount">
                        <div>{{ scope.row.memberNum }}</div>

                        <el-popover placement="bottom" :title="scope.row.name" width="200" trigger="hover">
                            <div v-for="item in scope.row.roleUserDetailVOList">
                                <p>{{ item.nickName }} / {{ item.mobile }}</p>
                            </div>
                            <i class="el-icon-warning-outline" slot="reference" style="margin-left: 10px" v-if="scope.row.memberNum"></i>
                        </el-popover>
                    </div>
                </template>
            </el-table-column>
            <el-table-column :label="$t('actions')" align="center">
                <template slot-scope="scope">
                    <el-button type="text" v-if="scope.row.level == 1" @click="viewsRole(scope.row)">{{ $t('view') }}</el-button>
                    <div v-else>
                        <el-button type="text" @click="edits(scope.row)">{{ $t('edit') }}</el-button>
                        <el-button type="text" @click="deletes(scope.row)">{{ $t('delete') }}</el-button>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <el-dialog :title="detail.name + ' ' + $t('Permissions')" :visible.sync="dialogVisible" width="800px">
            <Role disabled ref="diaRoles" key="dialogKey" title="FrontStation" :roleList="roleList" :permissionList="permissionList" :boxStyle="boxStyle" />
            <Role disabled title="Front Manager APP" :permissionList="frontManagerPermissionList" :roleList="roleList" :boxStyle="{ background: 'none', margin: 0, padding: 0, width: '100%' }" />
            <span slot="footer" class="dialog-footer">
                <el-button type="primary" @click="closeDialog">{{ $t('gotIt') }}</el-button>
            </span>
        </el-dialog>
        <el-dialog :title="$t('tips')" :visible.sync="errordialogVisible" width="30%">
            {{ content }}
            <span slot="footer" class="dialog-footer">
                <el-button type="primary" @click="errordialogVisible = false">{{ $t('gotIt') }}</el-button>
            </span>
        </el-dialog>
    </div>
</template>
<script>
import { get_role_list } from '@/api/modules/employee';
import Role from './components/role';
import { del_role } from '@/api/modules/user';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            list: [],
            dialogVisible: false,
            detail: {},
            boxStyle: {
                backgroundColor: '#ffffff',
                width: '100%',
                padding: '0',
                margin: '0'
            },
            permissionList: [],
            frontManagerPermissionList: [],
            dialogKey: 'dialogKey',
            roleList: [],
            errordialogVisible: false,
            content: ''
        };
    },
    components: {
        Role
    },
    async mounted() {
        this.getList();
        this.permissionList = await this.$store.dispatch('user/getPermissionList', 'MERCHANT_POWER');
        this.frontManagerPermissionList = await this.$store.dispatch('user/getPermissionList', 'MANAGE_APP_POWER');
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    methods: {
        getList() {
            get_role_list({
                merchantId: this.userInfo.merchantId,
                showOwner: 1
            }).then((res) => {
                this.list = res;
            });
        },
        viewsRole(item) {
            this.detail = item;
            try {
                this.roleList = JSON.parse(item.rule);
            } catch (e) {
                this.roleList = [];
            }

            this.dialogVisible = true;
        },
        edits(item) {
            this.$router.push({
                path: '/organization/roleCtrl/edit',
                query: {
                    target: item.roleId ? JSON.stringify(item) : null
                }
            });
        },
        deletes(item) {
            del_role(item.roleId)
                .then((res) => {
                    this.$message.success();
                    this.getList();
                })
                .catch((err) => {
                    this.content = err.msg;
                    this.errordialogVisible = true;
                });
        },
        goBackFun() {
            this.$router.go(-1);
        },
        closeDialog() {
            this.dialogVisible = false;
            this.dialogKey = 'dialogKey' + Math.random();
        }
    }
};
</script>
<style lang="scss" scoped>
.cursor-pointer {
    display: flex;

    .title {
        font-weight: bold;
        margin-top: 5px;
        font-size: 24px;
    }
}

.tables {
    margin-top: 20px;
}
.userCount {
    display: flex;
    align-items: center;
}
</style>
