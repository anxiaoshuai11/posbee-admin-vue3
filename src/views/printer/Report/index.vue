<template>
    <b-row class="d-flex justify-content-center" style="height: 100%">
        <b-col lg="6" md="12" sm="12" class="config-options px-40">
            <div class="font-medium-4 font-weight-bolder mb-20">{{ $t('reportPrinter') }}</div>
            <BaseSetting ref="BaseSetting"></BaseSetting>
        </b-col>
    </b-row>
</template>

<script>
import BaseSetting from './BaseSetting';
import { printing_update } from '@/api/modules/printer';

export default {
    components: {
        BaseSetting
    }
};
</script>

<style lang="scss" scoped>
.pr-10vw {
    padding-right: 10vw;
    box-sizing: border-box;
}
.config-options {
    background-color: #ffffff;
    box-sizing: border-box;
    padding-top: 20px;
}
.sidebar-wrp {
    background-color: #f2f2f2;
}
</style>
