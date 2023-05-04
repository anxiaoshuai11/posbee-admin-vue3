<template>
    <div>
        <!-- 预计取餐时间 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('estimatedPickupTime')"></LineTitle>
            <b-input-group :append="$t('minutes')" class="input-group-merge w-112 mt-2">
                <!--时长-->
                <b-form-input type="number" v-model="item.start" :placeholder="$t('duration')" />
            </b-input-group>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 商家接单方式 -->
        <TakeOrderMethod></TakeOrderMethod>
        <!-- 单号管理 -->
        <div class="default-card mt-1 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('numberManage')"></LineTitle>
            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">{{ $t('numberManageTip') }}</div>
                <b-form-input class="w-112" type="number" v-model="item.start" :placeholder="$t('duration')" />
            </div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>

    </div>
</template>
<script>
import TakeOrderMethod from "./takeOrderMethod.vue"
export default {
    components: {
        TakeOrderMethod
    },
    data() {
        return {
            property: 'value',
            item: {
                start: '20'
            },

        };
    },
    methods: {
        saveIntervalBtn() { }
    }
}

</script>
<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>