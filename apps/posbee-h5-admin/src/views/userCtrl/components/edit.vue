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
        <div class="marketBody">
            <el-form ref="form" :model="form" label-width="160px" :rules="rules">
                <el-form-item :label="$t('mobile')" prop="mobile">
                    <el-input v-model="form.mobile" style="width: 30%" :disabled="form.status != 0 && form.status != 3" maxLength="10"></el-input>
                </el-form-item>
                <el-form-item v-if="form.email" :label="$t('email')">
                    <el-input v-model="form.email" style="width: 30%" disabled></el-input>
                </el-form-item>
                <el-form-item :label="$t('nickName')" prop="nickName">
                    <el-input v-model="form.nickName" style="width: 30%" maxLength="50"></el-input>
                </el-form-item>
                <el-form-item :label="$t('accountLogin')" prop="loginType">
                    <div
                        class="bformgroup"
                        :class="{
                            disabled: form.level == 1
                        }"
                    >
                        <div
                            class="bformradio"
                            :class="{
                                active: form.loginType === item.value
                            }"
                            v-for="(item, index) in loginTypeOptions"
                            :key="index"
                            @click="changeLoginType(item)"
                        >
                            {{ item.text }}
                        </div>
                    </div>
                    <div class="color999">
                        {{ form.loginType === 1 ? $t('onlyLoginStationTips') : $t('FullPlatformLoginTips') }}
                    </div>
                </el-form-item>
                <el-form-item :label="$t('pinCode')" :key="pinKey" prop="pinCode">
                    <!-- <el-input v-model="form.pinCode" style="width: 30%"></el-input> -->
                    <div class="pinCode">
                        <div class="iptList">
                            <div v-for="(item, i) in pinValue" :key="i">
                                <el-input :ref="'ipt' + i" v-model="pinCodeDefault[i]" style="flex: 1" @input="pinCodeChange($event, i)" maxLength="1"></el-input>
                            </div>
                        </div>
                        <el-button type="text" class="btn" @click="randomPin">{{ $t('randomAppead') }}</el-button>
                    </div>
                    <div class="color999">{{ $t('pinCodeTips') }}</div>
                </el-form-item>
                <el-form-item :label="$t('employeeRole')" prop="roleId">
                    <el-input v-if="form.level == 1" v-model="form.roleName" style="width: 30%" disabled></el-input>
                    <p-select v-else v-model="form.roleId" style="width: 30%" @change="getPermission">
                        <p-option v-for="item in noOwerRoleList" :label="item.name" :value="item.roleId" :key="item.roleId"></p-option>
                    </p-select>
                    <Role
                        disabled
                        title="FrontStation"
                        :permissionList="permissionList"
                        :key="roleKey"
                        :roleList="frontStationRoleList"
                        :boxStyle="{ background: '#fff', margin: '20px 0 0 0', padding: '10px', width: '60%' }"
                    />
                    <Role
                        disabled
                        :title="$t('merchantPortal')"
                        :permissionList="merchantManagePermissionList"
                        :roleList="merchantManageRoleList"
                        :boxStyle="{ background: '#fff', margin: '20px 0 0 0', padding: '10px', width: '60%' }"
                    />
                    <Role
                        v-show="form.loginType == 2"
                        disabled
                        title="Front Manager APP"
                        :permissionList="frontManagerPermissionList"
                        :roleList="frontManagerRoleList"
                        :boxStyle="{ background: '#fff', margin: '20px 0 0 0', padding: '10px', width: '60%' }"
                    />
                </el-form-item>
                <el-form-item :label="$t('hourlyWage')" prop="hourlyWage">
                    <b-input-group style="width: 30%">
                        <b-input-group-prepend is-text>$</b-input-group-prepend>
                        <b-form-input v-model="form.hourlyWage" @input="handleInput(form, 'hourlyWage')" placeholder="0.00"></b-form-input>
                        <b-input-group-append is-text>/{{ $t('hours') }}</b-input-group-append>
                    </b-input-group>
                </el-form-item>
                <el-form-item :label="$t('dateOfEntry')" v-if="form.status != 0">
                    <el-date-picker type="date" v-model="form.entryTime" style="width: 30%" value-format="MM/dd/yyyy hh:mm:ss A" format="MM/dd/yyyy" :disabled="form.status == 2"></el-date-picker>
                </el-form-item>
                <el-form-item :label="$t('resignationDate')" v-if="form.status == 2">
                    <el-date-picker type="date" v-model="form.leaveTime" style="width: 30%" value-format="timestamp" format="MM/dd/yyyy" disabled></el-date-picker>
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
import { divide100, multiply100 } from '@/utils/calculate.js';
import { validatorNum } from '@/utils/validators';
import { mapState } from 'vuex';
import Role from './role.vue';
import { convertToTimeStringInTimezone, intlDateTimeFormat } from '@/utils/time';
export default {
    data() {
        return {
            form: {},
            loginTypeOptions: [
                { text: this.$t('FullPlatformLogin'), value: 2 },
                { text: this.$t('onlyLoginStation'), value: 1 }
            ],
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
                ],
                mobile: [
                    {
                        required: true,
                        message: this.$t('enterMobile'),
                        trigger: ['blur', 'change']
                    },
                    {
                        len: 10,
                        message: this.$t('phoneIncorrect'),
                        trigger: ['blur', 'change']
                    }
                ],
                nickName: [
                    {
                        required: true,
                        message: this.$t('nickName'),
                        trigger: ['blur', 'change']
                    }
                ],
                roleId: [
                    {
                        validator: (rule, value, callback) => {
                            if (typeof value == 'number') {
                                callback();
                            } else {
                                callback(new Error(this.$t('selectRole')));
                            }
                        },
                        trigger: ['blur', 'change'],
                        required: true
                    }
                ]
            },
            pinValue: '',
            pinKey: 'pinKey',
            pinCodeDefault: [],
            selectedList: [],
            roleKey: 'roleKey'
        };
    },
    components: {
        Role
    },
    computed: {
        ...mapState('user', ['userInfo', 'selectUser', 'roleList', 'permissionList', 'frontManagerPermissionList', 'merchantManagePermissionList']),
        noOwerRoleList() {
            return this.roleList.filter((item) => item.level != 1);
        },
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
    async created() {
        await this.$store.dispatch('user/getPermissionList', 'MERCHANT_POWER');
        await this.$store.dispatch('user/getPermissionList', 'MANAGE_APP_POWER');
        await this.$store.dispatch('user/getPermissionList', 'MERCHANT_MANAGE_POWER');
        this.getDetail(this.selectUser.accountId);
        const data = await this.$store.dispatch('user/getPinValue');
        this.pinValue = data?.pinCodeLength;
        this.pinKey = Math.random();
    },
    mounted() {},
    methods: {
        goBackFun() {
            this.$router.go(-1);
        },
        getDetail(id) {
            get_user_detail({
                merchantId: this.userInfo.merchantId,
                accountId: id
            }).then((res) => {
                this.form = res;
                if (this.form.entryTime) {
                    this.form.entryTime = Date.intlDateTimeFormat({ timestamp: this.form.entryTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                }
                this.form.hourlyWage = divide100(this.form.hourlyWage).toString();
                this.pinCodeDefault = Array.from(res.pinCode);
                this.getPermission();
            });
        },
        changeLoginType(item) {
            this.form.loginType = item.value;
        },
        onSubmit() {
            this.$refs.form.validate((valid) => {
                if (valid) {
                    let param = this.deepClone(this.form);
                    if (param.entryTime) {
                        param.entryTime = Date.convertToTimeStringInTimezone({ timeString: param.entryTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                    }
                    param.leaveTime = this.form.leaveTime ? Date.localTimestampToTimezone({ timestamp: this.form.leaveTime }) : null;
                    param.hourlyWage = this.form.hourlyWage ? multiply100(Number(this.form.hourlyWage)) : null;
                    const { email, leaveTime, name, roleName, statusName, ...newParam } = param;
                    edit_user({
                        merchantId: this.userInfo.merchantId,
                        ...newParam
                    }).then((res) => {
                        this.$message.success();
                        this.goBackFun();
                    });
                }
            });
        },
        randomPin() {
            //通过时间戳后六位生成随机数
            const randomNum = new Date().getTime().toString().slice(-this.pinValue);
            this.form.pinCode = randomNum;
            this.pinCodeDefault = Array.from(randomNum);
        },
        pinCodeChange(target, i) {
            const value = this.pinCodeDefault[i];
            const refIpt = 'ipt' + (i + 1);
            const beforeIpt = 'ipt' + (i - 1);
            const pattern = /^[0-9]\d*$/g;
            if (pattern.test(value)) {
                if (i < this.pinValue - 1) {
                    if (value.length == 1) {
                        this.$refs[refIpt][0].focus();
                    }
                }
            } else {
                // 输入值不为正整数，则从中提取出数字并拼接为字符串，赋值给model.time
                if (value.length == 0 && i != 0) {
                    this.$refs[beforeIpt][0].focus();
                }
                const num = value.match(/\d+/g);
                this.pinCodeDefault[i] = num ? num.join('') : '';
            }
            this.form.pinCode = '';
            for (let a = 0; a <= this.pinValue - 1; a++) {
                if (this.pinCodeDefault[a]) {
                    this.form.pinCode += this.pinCodeDefault[a];
                }
            }
        },
        getPermission(val) {
            const target = this.roleList.filter((item) => {
                return item.roleId == this.form.roleId;
            })[0];
            try {
                this.selectedList = JSON.parse(target.rule);
            } catch (e) {
                this.selectedList = [];
            }

            this.roleKey = 'roleKey' + Math.random();
            if (!val) return;
            const selected = this.noOwerRoleList.find((item) => item.roleId === val);

            if (selected) {
                this.form.loginType = selected.name === 'Manager' ? 2 : 1;
            }
        },
        handleInput(item, key) {
            if (item[key] > 999999.99) {
                setTimeout(() => {
                    item[key] = 999999.99;
                }, 0);
                return;
            }
            validatorNum(item, key);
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

.icon-active {
    width: 32px;
    height: 24px;
    margin-left: 6px;
}

.marketBody {
    margin-top: 20px;
    background: #fff;
    padding: 50px 0;
    .bformgroup {
        width: 300px;
        height: 40px;
        display: flex;
        border: 1px solid #7367f0;
        border-radius: 8px;
        text-align: center;
        line-height: 40px;
        color: #7367f0;
        overflow: hidden;

        &.disabled {
            color: #aaa;
            background: #f5f5f5;
            border-color: #ddd;
            cursor: not-allowed;
            pointer-events: none; // 防止 hover 变化或点击
        }
        .bformradio {
            width: 150px;
        }

        .active {
            color: #fff;
            background-color: #695aff;
        }
    }
    .pinCode {
        display: flex;
        .iptList {
            display: flex;
            width: 30%;
            .el-input__inner {
                text-align: center;
            }
        }

        .btn {
            margin-left: 15px;
            color: #7367f0;
        }
    }
}
</style>
