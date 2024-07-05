<template>
    <div class="flex-fill">
        <b-row>
            <b-col cols="12" lg="12" sm="12">
                <Time></Time>
            </b-col>
        </b-row>
        <b-row class="mt-16">
            <b-col cols="12" lg="12" sm="12">
                <Merchant></Merchant>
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
import Time from './components/Time';
import SeatMeal from './components/SeatMeal';

export default {
    components: {
        Merchant,
        Time,
        SeatMeal
    },
    data() {
        return {};
    },
    methods: {}
};
</script>

<style lang="scss" scoped></style>
