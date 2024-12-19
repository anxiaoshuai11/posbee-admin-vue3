<template>
    <!--编辑设备-->
    <Modal v-model="visible" :title="$t('editingEquipment')" size="lg" :confirm-text="$t('save')" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="deviceRules" tag="form">
            <b-row class="d-flex justify-content-center mt-20">
                <b-col :lg="9" md="12" sm="12">
                    <b-col :lg="9" md="12" sm="12" class="p-0">
                        <!--设备名称-->
                        <b-form-group :label="$t('deviceName')">
                            <AppendInput
                                v-model="deviceForm.deviceName"
                                type="text"
                                rules="required"
                                :validation-provider-name="$t('deviceName')"
                                :placeholder="$t('placeholder.deviceInputRequired')"
                                is-form
                                :class-arr="['w-100']"
                                :append-val="appendVal"
                            />
                        </b-form-group>
                    </b-col>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
import vSelect from 'vue-select';
import SendDeviceCode from './SendDeviceCode';
import DownloadApp from './DownloadApp';
import DeviceCode from './DeviceCode';
import { mapState } from 'vuex';
import { device_app_edit } from '@/api/modules/setting';

export default {
    components: {
        vSelect,
        SendDeviceCode,
        DownloadApp,
        DeviceCode
    },
    props: {},
    data() {
        return {
            visible: false,
            deviceForm: {
                deviceName: '',
                deviceType: {},
                remark: ''
            },
            merchantDeviceId: ''
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        appendVal() {
            const { deviceName } = this.deviceForm;
            return `${deviceName?.length}/30`;
        }
    },
    watch: {
        'deviceForm.deviceName': function (newVal) {
            if (newVal.length > 30) {
                this.$nextTick(() => {
                    this.deviceForm.deviceName = newVal.substring(0, 30);
                });
            }
        }
    },
    mounted() {
        // 编辑
        this.$bus.$on('editDeviceModal', (row) => {
            this.merchantDeviceId = row.id;
            this.deviceForm.deviceName = row.realDeviceName;
            this.visible = true;
        });
    },
    beforeDestroy() {
        this.$bus.$off('editDeviceModal');
    },
    methods: {
        submitFun() {
            this.$refs.deviceRules.validate().then((success) => {
                if (!success) {
                    return;
                }
                const { deviceForm } = this;
                const params = {
                    realDeviceName: deviceForm.deviceName,
                    id: this.merchantDeviceId
                };
                device_app_edit(params).then(() => {
                    this.visible = false;
                    this.$bus.$emit('updateDeviceList');
                    this.$message.success();
                });
            });
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';
.codeWrp {
    padding: 1.28rem 3.42rem;
    background-color: #fafbff;
    font-size: 2.28rem;
    color: #8a30ff;
    letter-spacing: 1.5rem;
    font-weight: bolder;
}
.qrcodeWrp {
    background-color: #fafbff;
    border-radius: 0.28rem;
    display: flex;
    .code {
        width: 8rem;
        height: 8rem;
        background-color: #e6e6e6;
    }
}
.deviceWrp {
    background-color: #fafbff;
    border-radius: 0.28rem;
}
.remark {
    div {
        line-height: 2rem;
    }
}
</style>
