<template>
    <div class="d-flex flex-column flex-fill fit">
        <div class="w-100">
            <SubTitle :title="$t('preManagement')"></SubTitle>
        </div>
        <div class="default-card">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-1">
                <template slot="right">
                    <!--预约URL-->
                    <b-button size="sm" variant="primary" @click="copyFun">{{ $t('reservationURL') }}</b-button>
                </template>
            </Tab>
        </div>

        <ReservationList v-show="activeIndex === 0"></ReservationList>
        <BaseSetting v-show="activeIndex === 1"></BaseSetting>
        <SMS v-show="activeIndex === 2"></SMS>
    </div>
</template>
<script>
import { get_generate_short_link } from '@/api/modules/common';
import ReservationList from './list/index.vue';
import BaseSetting from './base-setting/index.vue';
import { domainNameList } from '@/dictionary/domain';
import SMS from './SMS/index.vue';
import { mapState } from 'vuex';
export default {
    components: {
        ReservationList,
        BaseSetting,
        SMS
    },
    data() {
        return {
            tabArr: [{ text: this.$t('reservationList') }, { text: this.$t('baseSetting') }, { text: this.$t('preSmsSet') }],
            activeIndex: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex;
    },
    methods: {
        async copyFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let base = 'https://reserve.fronttab.com';

            if (process.env.VUE_APP_BASE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }

            const url = `${base}/pbee/pages/reservation?mid=${this.merchantDetail.mid}`;
            const params = {
                code: null,
                url
            };
            const shortLink = await get_generate_short_link(params);
            this.$copyFun(shortLink, this.$t('copyReservationUrlSuccess'));
        }
    }
};
</script>
