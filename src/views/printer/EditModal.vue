<template>
    <Modal v-model="visible" :title="$t('editPrinter')" size="lg" :confirm-text="$t('save')" @confirm="submitFun" @cancel="visible = false">
        <PrinterSetting ref="PrinterSetting" :printerId="printerId" :printerDetail="printerDetail"></PrinterSetting>
        <DeviceAssociationReminderModal ref="DeviceAssociationReminder" :bindDeviceDetail="bindDeviceDetail" @confirm="assConfirmFun"></DeviceAssociationReminderModal>
    </Modal>
</template>

<script>
import { printing_printer_update, printing_printer_detail, printing_printer_check_device_ass } from '@/api/modules/printer';
import DeviceAssociationReminderModal from './components/DeviceAssociationReminderModal';
import { mapState } from 'vuex';
import PrinterSetting from './components/PrinterSetting';

export default {
    components: {
        DeviceAssociationReminderModal,
        PrinterSetting
    },
    props: {
        printerId: {
            type: [Number, String],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            printerDetail: null,
            bindDeviceDetail: [],
            createData: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['languageList', 'submitParams'])
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.printerDetail = null;
                return;
            }
            if (!this.printerId) {
                return;
            }
            this.$nextTick(() => {
                this.$refs['PrinterSetting']?.getOptions();
            });
            printing_printer_detail(this.printerId).then((res) => {
                this.printerDetail = res;
            });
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
                        printerId: this.printerId,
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
            let params = { ...this.createData, id: this.printerId };
            //如果改成内置打印机，则将ip清空
            if (params.printerType === 2) {
                //内置打印机默认设置127.0.0.1
                params.printerIp = '127.0.0.1';
            }
            printing_printer_update(params)
                .then((res) => {
                    if (res.cueToneJson) {
                        res.cueToneJson = JSON.parse(res.cueToneJson);
                    }
                    if (res.sizeJson) {
                        res.sizeJson = JSON.parse(res.sizeJson);
                    }
                    if (res.speedJson) {
                        res.speedJson = JSON.parse(res.speedJson);
                    }
                    this.$message.success();
                    this.$bus.$emit('productPrintingList');
                    this.$emit('dataChange', res);
                    this.visible = false;
                    hideModal();
                })
                .finally(() => {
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
