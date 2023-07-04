<template>
    <PSidebar
        class="p-sidebar"
        :visible.sync="visible"
        :title="$t('priceChange')"
        :cancelFun="cancelFun"
    >
        <b-row class="d-flex justify-content-center">
            <b-col lg="10" md="10" sm="12" class="pt-40">
                <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" removePaddingX></Tab>
                <!--单规格餐品-->
                <MealPriceTab v-if="activeIndex !== 2" :activeIndex="activeIndex"></MealPriceTab>
                <!--菜单改价-->
                <MenuPriceTab v-if="activeIndex === 2" :activeIndex="activeIndex"></MenuPriceTab>
            </b-col>
        </b-row>
    </PSidebar>
</template>

<script>
    import MealPriceTab from './MealPriceTab'
    import MenuPriceTab from './MenuPriceTab'

    export default {
        components: {
            MealPriceTab,
            MenuPriceTab
        },
        data() {
            return {
                visible: false,
                activeIndex: 0,
                tabArr: [
                    {text: this.$t('changeBySingle')},
                    {text: this.$t('changeByMeal')},
                    {text: this.$t('changeByMenu')},
                ]
            }
        },
        methods: {
            cancelFun() {
                this.visible = false
            }
        }
    }

</script>

<style lang="scss" scoped>
    .p-sidebar {
        background-color: #ffffff;
    }
</style>
