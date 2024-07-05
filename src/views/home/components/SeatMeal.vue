<template>
    <div class="default-card">
        <b-row>
            <b-col lg="4" sm="12">
                <div class="p-40">
                    <div class="d-flex">
                        <!--套餐名称-->
                        <div class="row-title color999 mr-20">{{ $t('packageName') }}</div>
                        <!--基础套餐-->
                        <div class="meal-tag pl-8 pr-8 color695AFF d-flex align-items-center">{{ $t('basePackage') }}</div>
                    </div>
                    <div class="mt-20 d-flex">
                        <!--有效期-->
                        <div class="row-title color999 mr-20">{{ $t('validityPeriod') }}</div>
                        <div class="color333">2022-12-12 至 2023-12-12</div>
                    </div>
                    <!--去升级-->
                    <b-button style="margin-left: 6.1rem" class="w-94 mt-20" variant="primary" @click="">{{ $t('toUpgrade') }}</b-button>
                </div>
                <div style="margin-top: 5.71rem">
                    <img src="../../../assets/image/home/seat-meal-bg.png" alt="" />
                </div>
            </b-col>
            <!--套餐详情-->
            <b-col class="d-flex" lg="8" sm="12">
                <div class="p-20 w-100 h-100">
                    <div class="detailWrp p-32">
                        <LineTitle title="套餐详情"></LineTitle>
                        <div class="detailWrp--content mt-20">
                            <div>1. 多门店创建：实现门店全覆盖，同步上线外卖业务</div>
                            <div>2. 点餐系统：餐单快速调整，保持信息实时更新</div>
                            <div>3. 等位系统：营造私域流量、业务触达新方式</div>
                            <div>4. 预约系统：营造私欲流量、业务触达新方式</div>
                        </div>
                    </div>
                </div>
            </b-col>
        </b-row>
    </div>
</template>

<script>
export default {};
</script>

<style lang="scss" scoped>
.meal-tag {
    height: 1.71rem;
    font-size: 0.85rem;
    background-color: #e1deff;
    border-radius: 0.28rem;
}
.detailWrp {
    width: 100%;
    height: 100%;
    background-color: #fafbff;
    &--content {
        div {
            line-height: 1.85rem;
            color: #999999;
        }
    }
}

.row-title {
    width: 4.68rem;
    text-align: right;
}
</style>
