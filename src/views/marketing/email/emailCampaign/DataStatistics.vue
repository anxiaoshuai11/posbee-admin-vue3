<template>
    <b-row>
        <b-col lg="12" md="12" sm="12">
            <div class="border">
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <div class="px-24 py-12 border-bottom">{{ $t('last30days') }}</div>
                    </b-col>
                </b-row>
                <b-row class="py-24">
                    <b-col lg="2" md="3" sm="6">
                        <div class="border-right pl-24">
                            <div class="color999">{{ $t('emailSendCount') }}</div>
                            <div class="mt-12 font-large-1">{{ (statistics.emailsSent || 0).toLocaleString() }}</div>
                        </div>
                    </b-col>
                    <b-col lg="2" md="3" sm="6">
                        <div class="border-right">
                            <div class="color999">{{ $t('emailDeliveredCount') }}</div>
                            <div class="mt-12 font-large-1">{{ (statistics.emailsDelivered || 0).toLocaleString() }}</div>
                        </div>
                    </b-col>
                    <b-col lg="2" md="3" sm="6">
                        <div class="border-right">
                            <div class="color999">{{ $t('emailOpenedCount') }}</div>
                            <div class="mt-12 font-large-1">{{ (statistics.emailsOpend || 0).toLocaleString() }}</div>
                        </div>
                    </b-col>
                    <b-col lg="2" md="3" sm="6">
                        <div>
                            <div class="color999">{{ $t('ordersGenerated') }}</div>
                            <div class="mt-12 font-large-1">{{ (statistics.ordersDriven || 0).toLocaleString() }}</div>
                        </div>
                    </b-col>
                </b-row>
            </div>
        </b-col>
    </b-row>
</template>
<script>
export default {
    name: 'DataStatistics',
    props: {
        statistics: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {};
    }
};
</script>
<style scoped lang="scss"></style>
