<template>
    <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
        <LineTitle :title="$t('merchantsTakeOrdersMethods')"></LineTitle>
            <b-form-group class="mt-16">
                <b-form-radio-group
                v-model="takeOrdersMethods"
                :options="takeOrdersMethodsOptions"
                ></b-form-radio-group>
            </b-form-group>
            <div class="color999">自动接单为客户下单后，商家不需要确认订单，直接把订单下发给厨房;手动接单为客户下单后，商家需要手动确认下单后，才会把订单下发给厨房</div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{$t('save')}}</b-button>
    </div>
</template>

<script>
export default{
    data() {
        return {
            takeOrdersMethods: 1,
            takeOrdersMethodsOptions:[
                { text: '自动接单', value: 1 },
                { text: '手动接单', value: 2 }]
        };
    },
    methods:{
        saveIntervalBtn(){}
    }
}

</script>