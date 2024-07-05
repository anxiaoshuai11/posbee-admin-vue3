<template>
    <b-row class="d-flex justify-content-center mt-40 mb-40">
        <b-col lg="9" md="12" sm="12">
            <!--发送设备码-->
            <div class="color333 mb-12 mt-12 font-weight-bolder">{{ $t('sendDeviceCode') }}</div>
            <div class="deviceWrp p-12">
                <!-- 您可以选择 邮件/手机短信 将设备码发送给设备的相关人员 -->
                <div class="color999 mb-20">{{ $t('sendDeviceCodeRemark') }}</div>
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <!-- 邮箱-->
                        <b-form-group :label="$t('email')">
                            <b-form-input id="email" trim v-model.trim="sendFrom.email" :placeholder="$t('placeholder.enterEmail')" />
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <!-- 手机号 -->
                        <b-form-group :label="$t('mobile')">
                            <b-input-group>
                                <b-input-group-prepend>
                                    <b-dropdown text="US +1" variant="outline-primary">
                                        <b-dropdown-item>US +1</b-dropdown-item>
                                    </b-dropdown>
                                </b-input-group-prepend>
                                <!-- 输入接收设备码的手机号码-->
                                <b-form-input v-model.trim="sendFrom.mobile" type="number" trim :placeholder="$t('placeholder.enterDeviceCodeMobile')" />
                            </b-input-group>
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col>
                        <b-button class="mt-4 pl-28 pr-28" variant="primary" @click="sendDeviceFun">{{ $t('sendDeviceCode') }}</b-button>
                    </b-col>
                </b-row>
            </div>
        </b-col>
    </b-row>
</template>

<script>
import vSelect from 'vue-select';
import { send_device } from '@/api/modules/setting';
import { mapGetters } from 'vuex';

export default {
    components: {
        vSelect
    },
    props: {
        //设备信息
        deviceInfo: {
            type: Object,
            default: () => {}
        },
        deviceType: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            sendFrom: {
                email: '',
                mobile: ''
            }
        };
    },
    computed: {
        ...mapGetters('user', ['merchantName'])
    },
    methods: {
        sendDeviceFun() {
            const { sendFrom, deviceInfo, deviceType } = this;
            if (sendFrom.email || sendFrom.mobile) {
                this.debounceFun(() => {
                    send_device({
                        deviceCode: deviceInfo.deviceCode,
                        email: sendFrom.email,
                        mobile: sendFrom.mobile,
                        typeName: deviceType.label,
                        merchantName: this.merchantName
                    }).then(() => {
                        //发送成功
                        this.$message.success();
                    });
                })();
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.deviceWrp {
    background-color: #fafbff;
    border-radius: 0.28rem;
}
</style>
