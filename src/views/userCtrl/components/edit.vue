<template>
    <div class="flex-column justify-content-between">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t('employeeManagement') }}</h2>
            </div>
        </div>
        <div class="marketBody" v-if="form.name">
            <el-form ref="form" :model="form" label-width="160px" :rules="rules">
                <el-form-item :label="$t('employeeName')">
                    <el-input v-model="form.name" style="width: 30%" disabled></el-input>
                </el-form-item>
                <el-form-item :label="$t('mobile')">
                    <el-input v-model="form.mobile" style="width: 30%" disabled></el-input>
                </el-form-item>
                <el-form-item :label="$t('email')">
                    <el-input v-model="form.email" style="width: 30%" disabled></el-input>
                </el-form-item>
                <el-form-item :label="$t('pinCode')" prop="pinCode">
                    <el-input v-model="form.pinCode" style="width: 30%" :disabled="form.status == 2"></el-input>
                </el-form-item>
                <el-form-item :label="$t('dateOfEntry')" v-if="form.status != 0">
                    <el-date-picker type="date" v-model="form.entryTime" style="width: 30%" value-format="timestamp" :disabled="form.status == 2"></el-date-picker>
                </el-form-item>
                <el-form-item :label="$t('resignationDate')" v-if="form.status == 2">
                    <el-date-picker type="date" v-model="form.leaveTime" style="width: 30%" value-format="timestamp" disabled></el-date-picker>
                </el-form-item>
                <el-form-item :label="$t('employeeRole')">
                    <el-input v-if="form.level == 1" v-model="form.roleName" style="width: 30%" disabled></el-input>
                    <el-select v-else v-model="form.roleId" :disabled="form.status != 1" style="width: 30%">
                        <el-option v-for="item in roleList" :label="item.name" :value="item.roleId"></el-option>
                    </el-select>
                </el-form-item>

                <el-form-item v-if="form.status != 2">
                    <el-button type="primary" @click="onSubmit">{{ $t('saveChanges') }}</el-button>
                    <el-button type="default" @click="goBackFun">{{ $t('cancel') }}</el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>
<script>
import { get_role_list, get_user_detail, edit_user } from '@/api/modules/employee';
import { getDateTimeZone } from '@/utils/time.js';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            form: {},
            rules: {
                pinCode: [
                    {
                        validator: (rule, value, callback) => {
                            if (value.length == 0) {
                                callback(new Error(this.langReplace(this.$t('pinCodeWarn'), [this.pinValue])));
                            } else if (value.length == this.pinValue) {
                                callback();
                            } else {
                                callback(new Error(this.langReplace(this.$t('pinCodeWarn'), [this.pinValue])));
                            }
                        },
                        trigger: ['change', 'blur'],
                        required: true
                    }
                ]
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'selectUser', 'pinValue', 'roleList'])
    },
    created() {
        this.getDetail(this.selectUser.accountId);
    },
    mounted() {},
    methods: {
        goBackFun() {
            this.$router.go(-1);
        },
        getRoleList() {
            get_role_list({
                merchantId: this.userInfo.merchantId
            }).then((res) => {
                this.roleList = res;
            });
        },
        getDetail(id) {
            get_user_detail({
                merchantId: this.userInfo.merchantId,
                accountId: id
            }).then((res) => {
                this.form = res;
            });
        },
        onSubmit() {
            this.$refs.form.validate((valid) => {
                if (valid) {
                    let param = Vue.util.extend({}, this.form);
                    param.entryTime = this.form.entryTime ? getDateTimeZone(this.form.entryTime) : null;
                    param.leaveTime = this.form.leaveTime ? getDateTimeZone(this.form.leaveTime) : null;
                    const { email, leaveTime, mobile, name, roleName, statusName, ...newParam } = param;
                    edit_user({
                        merchantId: this.userInfo.merchantId,
                        ...newParam
                    }).then((res) => {
                        this.$message.success();
                        this.goBackFun();
                    });
                }
            });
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

.icon-active {
    width: 32px;
    height: 24px;
    margin-left: 6px;
}

.marketBody {
    margin-top: 100px;
}
</style>
