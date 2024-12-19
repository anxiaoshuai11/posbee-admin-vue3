<template>
    <Modal v-model="visible" :title="$t('createNewPrinter')" size="lg" :confirm-text="$t('saveAndNextStep')" @confirm="submitFun" @cancel="visible = false">
        <PrinterSetting ref="PrinterSetting"></PrinterSetting>
        <DeviceAssociationReminderModal ref="DeviceAssociationReminder" :bindDeviceDetail="bindDeviceDetail" @confirm="assConfirmFun"></DeviceAssociationReminderModal>
    </Modal>
</template>

<script>
import { printing_printer_create, printing_printer_check_device_ass } from '@/api/modules/printer';
import DeviceAssociationReminderModal from './components/DeviceAssociationReminderModal';
import { mapState } from 'vuex';
import PrinterSetting from './components/PrinterSetting';

export default {
    components: {
        DeviceAssociationReminderModal,
        PrinterSetting
    },
    data() {
        return {
            visible: false,
            bindDeviceDetail: {},
            createData: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['languageList', 'submitParams', 'schemeDetail'])
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.$nextTick(() => {
                    this.$store.commit('printer/SUBMIT_PARAMS', {});
                    this.$store.commit('printer/SCHEME_DETAIL', {});
                    this.$refs['PrinterSetting']?.getOptions();
                });
            }
        }
    },
    methods: {
        submitFun({ hideModal, showSubmitLoading }) {
            this.$refs['PrinterSetting'].printerSettingValidate((data) => {
                this.createData = data;
                if (data.printerType === 1) {
                    let params = {
                        deviceIds: data.deviceAppVersionIds,
                        merchantId: this.merchantDetail.merchantId,
                        printerId: null,
                        type: data.type
                    };
                    showSubmitLoading(true);
                    //检查设备是否被绑定
                    printing_printer_check_device_ass(params)
                        .then((res) => {
                            if (res?.length) {
                                this.bindDeviceDetail = res;
                                this.$refs['DeviceAssociationReminder'].visible = true;
                            } else {
                                this.assConfirmFun({ hideModal, showSubmitLoading });
                            }
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                } else {
                    this.assConfirmFun({ hideModal, showSubmitLoading });
                }
            });
        },
        assConfirmFun({ hideModal, showSubmitLoading }) {
            showSubmitLoading(true);
            //如果改成内置打印机，则将ip清空
            if (this.createData?.printerType === 2) {
                //内置打印机默认设置127.0.0.1
                this.createData.printerIp = '127.0.0.1';
            }
            printing_printer_create(this.createData)
                .then((res) => {
                    this.$message.success();
                    this.$bus.$emit('productPrintingList');
                    this.$bus.$emit('openPrinterPopup', res);
                    this.visible = false;
                })
                .finally(() => {
                    hideModal();
                    showSubmitLoading(false);
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.device-wrp {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background-color: #f7f6f9;
    gap: 20px;
}
::v-deep .vs__selected-options {
    flex-wrap: wrap !important;
}
</style>
