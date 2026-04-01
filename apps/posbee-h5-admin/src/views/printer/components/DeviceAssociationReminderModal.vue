<template>
    <Modal v-model="visible" size="md" :title="$t('deviceAssociationReminder')" :confirm-text="$t('sure')" @confirm="(val) => $emit('confirm', val)" @cancel="visible = false">
        <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }" style="max-height: 600px">
            <div class="content-wrp my-20 py-20 px-12" v-for="item in bindDeviceDetail" :key="item.deviceId">
                <div>
                    <span class="mr-20">{{ $t('deviceName') }} : {{ item.deviceName }}</span>
                </div>
                <div class="mt-12" v-for="printer in item.printerList">
                    <span class="mr-20">{{ $t('associatePrinter') }} : {{ printer.name }}</span>
                    <span class="font-weight-bolder" v-if="printer.printerIp">IP :{{ printer.printerIp }}</span>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </Modal>
</template>

<script>
/*多设备关联冲突弹窗*/
export default {
    props: {
        bindDeviceDetail: {
            type: [Array],
            default: () => []
        }
    },
    data() {
        return {
            visible: false
        };
    }
};
</script>

<style lang="scss" scoped>
.content-wrp {
    width: 100%;
    background-color: #f7f6f9;
}
</style>
