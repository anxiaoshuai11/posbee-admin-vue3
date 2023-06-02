<template>
    <b-row>
        <b-col lg="10" md="10" sm="12">
            <b-row>
                <b-col lg="6" md="6" sm="12">
                    <b-form-group label="字体">
                        <v-select
                            v-model="font"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="fontOption"
                            placeholder="字体"
                            :clearable="false"
                        />
                    </b-form-group>
                </b-col>
                <b-col lg="6" md="6" sm="12">
                    <b-form-group label="餐品价格为0">
                        <v-select
                            v-model="price0"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="priceOption"
                            placeholder="餐品价格为0"
                            :clearable="false"
                        />
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col class="titleWrp">
                    <div class="font-weight-bolder">页眉</div>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M5.68934 8.68934C5.10355 9.27513 5.10355 10.2249 5.68934 10.8107L10.9393 16.0607C11.5251 16.6464 12.4749 16.6464 13.0607 16.0607L18.3107 10.8107C18.8964 10.2249 18.8964 9.27513 18.3107 8.68934C17.7249 8.10355 16.7751 8.10355 16.1893 8.68934L12 12.8787L7.81066 8.68934C7.22487 8.10355 6.27513 8.10355 5.68934 8.68934Z" fill="#CCCCCC"/>
                    </svg>
                </b-col>
            </b-row>
            <b-row>
                <b-col>
                    <Header></Header>
                </b-col>
            </b-row>
        </b-col>
    </b-row>
</template>

<script>
    import Header from '../StyleConfig/Header'
    export default {
        components: {
            Header
        },
        data() {
            this.fontOption = [
                {label: '字体1', value: 1},
                {label: '字体2', value: 2},
                {label: '字体3', value: 3},
            ]
            this.priceOption = [
                {label: '不隐藏餐品', value: 1},
                {label: '藏餐品', value: 2}
            ]
            return {
                font: this.fontOption[0],
                price0: this.priceOption[0]
            }
        }
    }

</script>

<style lang="scss" scoped>
    .titleWrp{
        height: 64px;
        border-bottom: 1px solid #e6e6e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
</style>
