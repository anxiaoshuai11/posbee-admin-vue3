<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 p-40">
        <validation-observer ref="integralForm" #default="{ invalid }">
            <b-form  @submit.prevent="onSubmit">
                <b-row>
                    <b-col cols="12" md="4">
                        <b-form-group label="客户手机号">
                            <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="required">
                                <b-form-input v-model="mobile" type="number" required placeholder="必填，正确的客户手机号"
                                    @blur="onFocus"></b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </b-form-group>
                    </b-col>
                    <b-col>
                        <span class="form-text color695AFF mt-3" v-if="customerInfo">
                            {{ customerInfo.username }}(剩余积分{{ customerInfo.totalPoints ? customerInfo.totalPoints : 0 }})
                        </span>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col cols="12" md="4">
                        <b-form-group class="mt-1" label="增减类型">
                            <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label" :options="orderStatusOPtions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col cols="12" md="4">
                        <b-form-group label="积分值">
                            <validation-provider #default="{ errors }" name="points" vid="points"
                                rules="required|positive|integer">
                                <b-form-input v-model="points" type="number" required placeholder="积分值"></b-form-input>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col cols="12" md="4">
                        <b-form-group label="备注">
                            <b-form-input v-model="note" required placeholder="备注说明"></b-form-input>
                        </b-form-group>
                    </b-col>
                </b-row>

                <b-button class="mt-2 w-94" variant="primary" :disabled="invalid"  type="submit">{{ $t('save') }}</b-button>
            </b-form>
        </validation-observer>
    </div>
</template>

<script>
import vSelect from 'vue-select'
import { mapState } from 'vuex'
import { point_user_mobile, point_option_post } from '@/api/modules/customer'
export default {
    components: {
        vSelect
    },
    data() {
        return {
            note: '',
            points: '',
            mobile: '',
            orderStatusOPtions: [
                { label: '增加', value: 1 },
                { label: '减少', value: 2 }
            ],
            orderStatus: { label: '增加', value: 1 },
            customerInfo: null

        }
    },
    computed: {
        ...mapState('user', ['userInfo']),
        creaseType() {
            let obj = this.orderStatusOPtions.find(item => item.label === this.orderStatus.label)
            return obj?.value || null
        }
    },
    methods: {
        // 失焦 获取客户积分
        onFocus() {
            if (!this.mobile) {
                return
            }
            let params = {
                merchantId: this.userInfo.merchantId,
                mobile: this.mobile
            }
            point_user_mobile(params).then(res => {
                if (res) {
                    this.$message.success()
                    this.customerInfo = res
                } else {
                    this.$message.show({
                        title: '该客户不存在',
                        icon: 'none',
                        variant: 'secondary'
                    })
                }

            })
        },
        onSubmit() {
            this.$refs.integralForm.validate().then(success => {
                if (success) {
                    if (!this.customerInfo) {
                        this.$message.show({
                            title: '该客户不存在',
                            icon: 'none',
                            variant: 'secondary'
                        })
                        return
                    }
                    let points = '';
                    if(this.creaseType === 2){ // 减少
                        points = -Number(this.points)
                        console.log(-Number(this.points), '积分');
                    }else if(this.creaseType === 1){ // 增加
                        points = Number(this.points)
                    }
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        userId: this.customerInfo.userId,
                        points: points,
                        note: this.note
                    }
                    point_option_post(data).then(res => {
                        this.$message.success()
                        this.onFocus()
                    })
                }
            })


        },
    }
}
</script>
<style lang="scss" scoped></style>