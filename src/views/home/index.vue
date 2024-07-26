<template>
    <div class="flex-fill">
        <b-row>
            <b-col cols="12" lg="12" sm="12">
                <Time></Time>
            </b-col>
        </b-row>
        <b-row class="mt-16" v-if="!isEmployee">
            <b-col cols="12" lg="12" sm="12">
                <Merchant></Merchant>
            </b-col>
        </b-row>
        <b-row v-if="isEmployee">
            <b-col cols="12" lg="12" sm="12">
                <PosMerchant></PosMerchant>
            </b-col>
        </b-row>
        <!--<b-row>
      <b-col cols="12" lg="12" sm="12">
        <SeatMeal></SeatMeal>
      </b-col>
    </b-row>-->
    </div>
</template>

<script>
import Merchant from './components/Merchant';
import PosMerchant from './components/PosMerchant';
import Time from './components/Time';
import SeatMeal from './components/SeatMeal';
import { mapState, mapGetters } from 'vuex';

export default {
    computed: {
        ...mapState('user', ['merchantList', 'visitToken']),
        ...mapGetters('user', ['isEmployee'])
    },
    components: {
        Merchant,
        PosMerchant,
        Time,
        SeatMeal
    },
    methods: {}
};
</script>

<style lang="scss" scoped></style>
