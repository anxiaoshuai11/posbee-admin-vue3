<template>
    <b-row class="d-flex pt-12" style="height: 100%">
        <b-col lg="5" md="10" sm="12" class="d-flex justify-content-center align-items-center" @click="clickSidebarElementFun">
            <Ticket ref="Ticket"></Ticket>
        </b-col>
        <b-col lg="6" md="10" sm="12" class="bg-ffffff pt-12">
            <div class="d-flex justify-content-between">
                <div class="font-medium-4 font-weight-bolder">{{ $t('labelReceipt') }}</div>
                <div>
                    <b-button class="cancel-btn mr-20" variant="outline-primary" @click="$emit('rangeModalBtn')">{{ $t('printRange') }}</b-button>
                    <SubmitButton v-if="schemeDetail.id" class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />
                </div>
            </div>
            <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex" class="mb-12"></Tab>
            <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
            <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
        </b-col>
    </b-row>
</template>

<script>
import BaseSetting from './BaseSetting';
import StyleConfig from './StyleConfig';
import Ticket from './Ticket';
import { printing_update } from '@/api/modules/printer';
import { tagTest } from '@/mixins/printer/tagTest';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        StyleConfig,
        Ticket
    },
    mixins: [tagTest],
    data() {
        return {
            visible: false,
            activeIndex: 0,
            tabArr: [{ text: this.$t('baseConfigure') }, { text: this.$t('styleCongigure') }],
            isCreate: false
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex', 'languageList']),
        sliderTitle() {
            return this.schemeDetail?.name || '';
        }
    },
    methods: {
        clickSidebarElementFun() {
            this.$refs['Ticket']?.clickContainerElement();
        }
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
}
.sidebar-wrp {
    background-color: #f2f2f2;
}
</style>
