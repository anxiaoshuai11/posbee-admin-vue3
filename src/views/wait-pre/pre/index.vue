<template>
    <div>
        <div class="default-card">
            <div class="w-100 px-40 pt-40">
                <SubTitle :title="$t('preManagement')"></SubTitle>
            </div>
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab>
        </div>

        <ReservationList v-show="activeIndex === 0"></ReservationList>
        <BaseSetting v-show="activeIndex === 1"></BaseSetting>
        <SMS v-show="activeIndex === 2"></SMS>
    </div>
</template>
<script>
import ReservationList from './list/index.vue';
import BaseSetting from "./base-setting/index.vue"
import SMS from "./SMS/index.vue"
export default {
    components: {
        ReservationList,
        BaseSetting,
        SMS
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('reservationList') },
                { text: this.$t('baseSetting') },
                { text: this.$t('smsInfoSet') },
            ],
            activeIndex: 0
        };
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex
    }
}

</script>