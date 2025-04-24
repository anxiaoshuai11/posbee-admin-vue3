<template>
    <div class="flex-column justify-content-between" v-loading="loading">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ this.form.roleId ? $t('editRole') : $t('addRole') }}</h2>
            </div>
        </div>
        <div class="marketBody">
            <el-form ref="form" :model="form" label-width="160px" :rules="rules">
                <el-form-item :label="$t('roleName')" prop="name">
                    <el-input v-model="form.name" style="width: 30%" maxLength="50"></el-input>
                </el-form-item>
                <el-form-item :label="$t('describle')" prop="note">
                    <el-input v-model="form.note" style="width: 30%" maxLength="50"></el-input>
                </el-form-item>
                <el-form-item :label="$t('Permissions')">
                    <Role ref="roles" :boxStyle="boxStyle" :roleList="selectedList" />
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
import { check_role_name, add_role } from '@/api/modules/user';
import { mapState } from 'vuex';
import Role from './role.vue';
export default {
    components: {
        Role
    },
    data() {
        return {
            form: {
                name: '',
                note: ''
            },
            rules: {
                name: [
                    {
                        validator: (rule, value, callback) => {
                            if (value.length == 0) {
                                callback(new Error(this.$t('required')));
                            } else if (value == this.name) {
                                callback();
                            } else {
                                let param = {
                                    merchantId: this.userInfo.merchantId,
                                    name: value
                                };
                                check_role_name(param)
                                    .then((res) => {
                                        callback();
                                    })
                                    .catch((err) => {
                                        callback(new Error(err.msg));
                                    });
                            }
                        },
                        trigger: ['blur'],
                        required: true
                    }
                ]
            },
            boxStyle: {
                width: '800px'
            },
            target: null,
            name: '',
            loading: false,
            selectedList: []
        };
    },

    computed: {
        ...mapState('user', ['userInfo', 'selectUser', 'roleList', 'permissionList'])
    },
    created() {},
    async mounted() {
        await this.$store.dispatch('user/getPermissionList');
        let data = this.$route.query.target ? JSON.parse(this.$route.query.target) : null;
        if (data) {
            this.name = data.name;
            this.form = data;
            this.selectedList = JSON.parse(data.rule);
        }
    },
    methods: {
        goBackFun() {
            this.$router.go(-1);
        },
        onSubmit() {
            // this.loading = true;
            this.$refs.form.validate((valid) => {
                if (valid) {
                    if (this.$refs.roles.checkedValues.includes('MAXIMUM_DISCOUNT') && this.$refs.roles.checkValue()) return;
                    //保底策略，防止提交的时候discountCeiling字段为null
                    let rule = JSON.parse(JSON.stringify(this.$refs.roles.permissArray));
                    rule.map((item) => {
                        if (item.hasOwnProperty('discountCeiling') && item.discountCeiling === null) {
                            item.discountCeiling = '';
                        }
                        return item;
                    });

                    let param = {
                        note: this.form.note,
                        merchantId: this.userInfo.merchantId,
                        name: this.form.name,
                        rule: JSON.stringify(rule),
                        id: this.form.roleId ? this.form.roleId : null
                    };
                    add_role(param)
                        .then((res) => {
                            this.loading = false;
                            this.goBackFun();
                        })
                        .catch((err) => {
                            this.loading = false;
                        });
                } else {
                    this.loading = false;
                }
            });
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
            color: #8157e9;
        }
    }
}
</style>
