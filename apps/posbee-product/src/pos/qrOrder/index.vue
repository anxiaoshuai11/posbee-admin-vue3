<template>
    <div class="qrOrder"></div>
</template>
<script>
import { showLoadingToast, closeToast } from 'vant';
import { getDeviceOrder } from '@/api/modules/order';
import { useMainStore } from '@/store'
import { useGlobalStore } from '@/store/global'
export default {
    data() {
        return {};
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo }
    },
    async mounted() {
        const option = this.$route.query;
        this.getDeviceOrders(option);
    },
    methods: {
        async getDeviceOrders(option) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await getDeviceOrder({
                tableId: atob(option.tableId),
                merchantId: this.merchantInfo.id,
                deviceId: ''
            });

            useGlobalStore().setNum(res.data.customerSize);
            const paths = res.data?.orderInfoVOList?.length || res.data?.offlineOrderDetail?.itemInfos?.length ? '/dineIn/qrAgain/index' : '/dineIn/qrOrder/index';
            this.$router.replace({
                path: paths,
                query: option
            });
            closeToast();
        }
    }
};
</script>
<style lang="scss" scoped></style>
