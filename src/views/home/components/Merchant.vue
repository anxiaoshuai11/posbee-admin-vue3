<template>
    <div class="default-card merchant pl-xs-20 pr-xs-20">
        <b-row>
            <b-col class="d-flex flex-column justify-content-center align-items-center">
                <b-avatar
                        size="6.85rem"
                        :src="merchantDetail.logo"
                        variant="light-primary"
                        class="badge-minimal"
                        style="border: 1px solid #E6E6E6;"
                >
                    <feather-icon v-if="!merchantDetail.logo" icon="UserIcon" size="40"/>
                </b-avatar>
                <div class="merchant-title mt-20">{{merchantDetail.merchantName}}</div>
            </b-col>
        </b-row>
        <b-row class="d-flex justify-content-center">
            <!--店铺信息-->
            <b-col lg="6" md="10" sm="12">
                <div class="merchant--info d-sm-flex justify-content-between align-items-center p-20">
                    <div>
                        <div class="d-flex align-items-center">
                            <img class="mericon" src="../../../assets/image/svg/mobile.svg" alt="">
                            <span class="color333">+1 {{merchantDetail.concatMobile}}</span>
                        </div>
                        <div class="d-flex align-items-center mt-20">
                            <img class="mericon" src="../../../assets/image/svg/address.svg" alt="">
                            <span class="color333">{{merchantDetail.address}}</span>
                        </div>
                    </div>
                    <div class="mt-xs-12 d-xs-flex justify-content-end">
                        <b-button
                                v-ripple.400="'rgba(113, 102, 240, 0.15)'"
                                variant="primary"
                                @click="toEditMerchant"
                                class="ws-noWrp"
                        >
                            {{$t('goToEdit')}}
                        </b-button>
                    </div>
                </div>
            </b-col>
        </b-row>
        <b-row class="d-flex justify-content-center">
            <b-col lg="6" md="10" sm="12">
                <!--营业时间-->
                <div class="mt-20 p-20 merchant--business">
                    <!--账单记录-->
                    <LineTitle :title="$t('businessHours')"></LineTitle>
                    <!--营业时间-->
                    <div class="mt-20" v-for="(item, index) in businessTimeList" :key="index">
                        <div class="font-weight-bolder">{{item.weekLabel}}</div>
                        <div class="mt-16 color999">{{item.business}}</div>
                    </div>
                </div>
            </b-col>
        </b-row>
    </div>

</template>

<script>
    import {mapState} from 'vuex'
    import {formatAMPM} from '@/utils/time'
    import {businessText} from '@/mixins/businessText'

    export default {
        mixins: [businessText],
        data() {
            return {
                businessTimeList: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
        },
        watch: {
            merchantDetail: {
                handler(newVal) {
                    if(!newVal) {
                        return
                    }
                    this.businessTimeList = this.showBusinessTextFun(newVal)
                },
                immediate: true
            }
        },
        methods: {
            toEditMerchant() {
                this.$router.push({
                    path: `/apps/merchant/edit/${this.merchantDetail.merchantId}`,
                })
            }
        }
    }
</script>

<style lang="scss" scoped>
    .merchant {
        padding-top: 4.57rem;
        padding-bottom: 4.57rem;

        &-title {
            color: #333333;
            font-weight: bolder;
            font-size: 2.57rem;
        }

        &--info {
            /*width: 40%;*/
            margin-top: 1.71rem;
            border: 1px solid #E6E6E6;
            border-radius: 0.28rem;
        }

        &--business {
            /*width: 40%;*/
            min-height: 10rem;
            border: 1px solid #E6E6E6;
            border-radius: 0.28rem;
        }
    }

    .mericon {
        width: 1.14rem;
        height: 1.14rem;
        margin-right: 0.57rem;
    }
</style>
