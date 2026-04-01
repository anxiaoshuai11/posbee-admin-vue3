<template>
    <!--修改名称-->
    <Modal v-model="visible" :title="$t('editName')" size="md" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="nameRules" tag="form">
            <b-row class="mb-20">
                <b-col lg="12" md="12" sm="12">
                    <!--名称-->
                    <b-form-group :label="$t('userName')">
                        <validation-provider #default="{ errors }" vid="userName" :name="$t('userName')" rules="required">
                            <AppendInput
                                v-model="username"
                                type="text"
                                rules="required"
                                :validationProviderName="$t('userName')"
                                :placeholder="$t('userName')"
                                is-form
                                :class-arr="['w-100']"
                                :append-val="appendVal"
                            />
                        </validation-provider>
                    </b-form-group>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
import { edit_username } from '@/api/modules/account';
import { mapState } from 'vuex';

export default {
    data() {
        return {
            visible: false,
            username: ''
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        appendVal() {
            const name = this.username ?? '';
            return `${name.length}/40`;
        }
    },
    watch: {
        username(newVal) {
            this.$nextTick(() => {
                if (newVal && newVal.length > 40) {
                    this.username = newVal.substring(0, 40);
                }
            });
        },
        visible(newVal) {
            if (newVal) {
                this.username = this.userInfo?.username ?? '';
            }
        }
    },
    created() {
        // this.$extend('userName', {
        //     validate(value) {
        //       return value.length <= 40
        //     },
        //     message: '最多40个字'
        // })
    },
    methods: {
        submitFun({ hideModal, showSubmitLoading }) {
            this.$refs.nameRules.validate().then((success) => {
                if (!success) {
                    return;
                }
                const { username } = this;
                showSubmitLoading(true);
                edit_username({ username }).then(() => {
                    hideModal();
                    this.$store.commit('user/UPDATE_USERINFO', { username: this.username });
                    this.$message.success();
                    showSubmitLoading(false);
                });
            });
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .input-group-text {
    color: #999999;
}
</style>
