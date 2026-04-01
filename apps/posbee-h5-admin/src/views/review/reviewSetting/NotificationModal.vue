<template>
    <Modal size="md" :title="title" v-model="visible" :confirmText="$t('add')" @confirm="confirmFun" @cancel="visible = false">
        <b-row class="mt-16 mb-24">
            <b-col>
                <validation-observer ref="notification" #default="{ invalid }">
                    <validation-provider v-if="type === 'mobile'" #default="{ errors }" vid="mobile" :name="$t('mobile')" rules="required|length:10">
                        <b-form-group :label="$t('mobile')">
                            <b-form-input type="number" v-model="inputValue" :placeholder="$t('enterMobile')" @input="mobileChangeFun"></b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </b-form-group>
                    </validation-provider>
                    <validation-provider v-if="type === 'email'" #default="{ errors }" vid="email" :name="$t('email')" rules="required|email">
                        <b-form-group :label="$t('email')">
                            <b-form-input type="text" v-model="inputValue" :placeholder="$t('enterEmailPlaceholder')"></b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </b-form-group>
                    </validation-provider>
                </validation-observer>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
import { validatorInterger } from '@/utils/validators';
export default {
    props: {
        //弹窗的类型，手机号，邮箱
        type: {
            type: String,
            default: 'mobile'
        }
    },
    data() {
        return {
            visible: false,
            inputValue: ''
        };
    },
    watch: {
        visible(val) {
            if (!val) {
                this.inputValue = '';
            }
        }
    },
    computed: {
        title() {
            return this.type === 'mobile' ? this.$t('addPhoneNumber') : this.$t('addEmail');
        }
    },
    methods: {
        mobileChangeFun(event) {
            this.$nextTick(() => {
                this.inputValue = validatorInterger(event);
            });
        },
        confirmFun() {
            this.$refs.notification?.validate().then((valid) => {
                if (valid) {
                    this.$emit('confirm', this.inputValue);
                }
            });
        }
    }
};
</script>

<style scoped lang="scss"></style>
