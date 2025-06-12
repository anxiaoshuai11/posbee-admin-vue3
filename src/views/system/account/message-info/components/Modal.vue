<template>
    <!--修改名称-->
    <Modal v-model="visible" :title="$t('editRateAndRecipient')" size="md" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="emailRules" tag="form">
            <b-row class="mb-20">
                <b-col lg="12" md="12" sm="12">
                    <validation-provider #default="{ errors }" :name="$t('receivingFrequency')" rules="required">
                        <b-form-group :label="$t('receivingFrequency')">
                            <b-form-checkbox-group v-model="selected" :options="options"></b-form-checkbox-group>
                        </b-form-group>
                        <div class="mt-8" :style="`color: red; font-size: 13px`">{{ errors[0] }}</div>
                    </validation-provider>
                </b-col>
                <b-col lg="12" md="12" sm="12">
                    <!--名称-->
                    <b-form-group :label="$t('receivePerson')">
                        <validation-provider #default="{ errors }" rules="email|repeat">
                            <b-input-group>
                                <b-form-input v-model="form.Email" :placeholder="$t('addEmail')" />
                                <b-input-group-append>
                                    <b-button variant="primary" @click="addEmail" :disabled="errors[0] || !form.Email">{{ $t('add') }}</b-button>
                                </b-input-group-append>
                            </b-input-group>
                            <div class="mt-8" :style="`color: ${errors[0] ? 'red' : 'gray'}; font-size: 13px`">{{ errors[0] ? errors[0] : $t('addOneOrMoreEmailAddress') }}</div>
                        </validation-provider>
                    </b-form-group>
                </b-col>
                <b-col lg="12" md="12" sm="12">
                    <el-tag class="mr-12 mt-12" closable @close="handleClose(tag)" v-for="tag in tagList" :key="tag">{{ tag }}</el-tag>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
import { set_sale_message_info } from '@/api/modules/account';
import { mapState } from 'vuex';

export default {
    data() {
        return {
            visible: false,
            selected: [], // 选中的值会存入此数组
            options: [
                { text: this.$t('everyDay'), value: '1' },
                { text: this.$t('everyWeek'), value: '2' },
                { text: this.$t('everyMonth'), value: '3' } // 可禁用单个选项
            ],
            form: {
                Email: ''
            },
            tagList: []
        };
    },
    props: {
        emailList: {
            type: Array,
            default: []
        },
        noticeType: {
            type: String,
            default: ''
        }
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible(newVal) {
            this.tagList = this.emailList;
            this.selected = this.noticeType.split(',');
            if (newVal) {
                this.form.Email = '';
            }
        }
    },
    created() {
        this.$extend('email', {
            validate(value) {
                const list = value.split(',');
                const reg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                let type;
                for (let i = 0; i < list.length; i++) {
                    type = reg.test(list[i]);
                    if (!type) break;
                }
                return type;
            },
            message: this.$t('eamilAddressError')
        });

        this.$extend('repeat', {
            validate(value) {
                const arr = value.split(',');
                return !arr.some((x, index, arr) => arr.findIndex((y) => y == x) != index);
            },
            message: this.$t('emailRepeat')
        });
    },
    methods: {
        submitFun({ hideModal, showSubmitLoading }) {
            this.$refs.emailRules.validate().then((success) => {
                if (!success) {
                    return;
                }
                showSubmitLoading(true);
                set_sale_message_info({
                    merchantId: this.merchantDetail.merchantId,
                    noticeEmail: this.tagList.join(','),
                    noticeType: this.selected
                        .filter((item) => item)
                        .sort()
                        .join(',')
                })
                    .then(() => {
                        hideModal();
                        this.$message.success();
                        showSubmitLoading(false);
                        this.$emit('refresh');
                    })
                    .catch(() => {
                        showSubmitLoading(false);
                    });
            });
        },
        addEmail() {
            // 判断下原来是不是有
            const emailList = this.form.Email.split(',');
            const repeat = this.tagList.some((item) => emailList.includes(item));
            if (repeat) {
                this.$message.error(this.$t('emailRepeat'));
                return;
            }
            if (this.tagList.length + emailList.length > 20) {
                this.$message.error(this.$t('emailLimit'));
                return;
            }
            this.tagList = this.tagList.concat(emailList);
            this.form.Email = '';
        },
        handleClose(tag) {
            this.tagList = this.tagList.filter((item) => item != tag);
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .input-group-text {
    color: #999999;
}
</style>
