<template>
    <div class="default-card p-40">
        <b-row>
            <b-col class="d-flex align-items-center" lg="6" md="12" sm="12">
                <b-avatar size="4.57rem" :src="merchantDetail.logo" variant="light-primary" class="badge-minimal">
                    <feather-icon v-if="!merchantDetail.logo" icon="UserIcon" size="40"/>
                </b-avatar>
                <div class="ml-16">
                    <div class="font-weight-bolder color333">{{ merchantDetail.merchantName }}</div>
                    <div class="mt-8 color999">{{ merchantDetail.concatMobile }}</div>
                    <div class="mt-8 color999">{{ merchantDetail.address }}</div>
                </div>
            </b-col>

            <b-button variant="primary" v-if="showButton" class="mt-auto mb-auto ml-auto" @click="openPayInfo">
                {{cardList.length ? $t('editPayinfo') : $t('addPayinfo') }}
            </b-button>
            <b-col lg="6" md="12" sm="12" v-if="false">
                <div class="mealWrp pt-20 pr-40 pb-20 pl-40">
                    <div class="mealWrp--imageWrp">
                        <img class="mealWrp--imageWrp-image" src="../../../../../assets/image/meal-and-bill/meal.png"
                             alt="">
                    </div>
                    <div class=" ml-20">
                        <!--基础套餐-->
                        <div class="color333 font-weight-bolder">{{ $t('basePackage') }}</div>
                        <!--<div class="mt-8 mb-8">2022-12-12 至 2023-12-12</div>-->
                        <div>
                            <b-button variant="flat-warning" class="p-0 d-flex align-items-center"
                                      @click="$bus.$emit('underDevelopment')">
                                <!--套餐详情-->
                                <span>{{ $t('packageDetails') }}</span>
                                <feather-icon icon="ChevronRightIcon" size="18"/>
                            </b-button>
                        </div>
                    </div>
                    <!--去升级-->
                    <b-button variant="warning" class="mt-auto mb-auto ml-auto"
                              @click="$bus.$emit('underDevelopment')">{{ $t('toUpgrade') }}
                    </b-button>
                </div>
            </b-col>
        </b-row>
        <el-dialog
                :visible.sync="dialogVisible"
                width="60%"
                top="1vh"
        >
            <iframe ref="iframesForH5" :key="iframesKey" :src="url" width="100%" frameborder="0" height="800"></iframe>
        </el-dialog>
    </div>
</template>

<script>
    import {mapState} from 'vuex'
    import {get_payment_list} from '@/api/modules/pay'
    import {domainNameList} from '@/dictionary/domain'
    import {getRandomKey} from '@/utils/tools'
    import {getDict} from '@/api/modules/common'

    export default {
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        data() {
            return {
                dialogVisible: false,
                cardList: [],
                url: '',
                iframesKey: 'iframesKey',
                showButton: 0
            }
        },
        mounted() {
            //接受iframe传过来的参数
            // window.addEventListener('message',(val)=>{
            //   this.cardList = val.data
            //   console.log('cesss', this.cardList)
            // })
            this.getpaymentList()
            this.getUrl()
            this.geDictionary()
        },
        methods: {
            openPayInfo() {
                this.dialogVisible = true
                this.iframesKey = getRandomKey(5)
                // this.$nextTick(()=>{
                //   const iframes = this.$refs.iframesForH5.contentWindow
                //   const json = {
                //     isPass: true,
                //     lang: 'ch-en'
                //   }
                // iframes.postMessage(json,'*')
                // })
            },
            getpaymentList() {
                get_payment_list({merchantId: this.merchantDetail.merchantId}).then(res => {
                    this.cardList = res.cardListVOList
                })
            },
            getUrl() {
                let base = domainNameList.find(item => item.env === process.env.VUE_APP_BASE_ENV)?.origin
                this.url = `${base}/pbee/#/pages/payment?merchantId=${this.merchantDetail.merchantId}&isPass=true&lang=${localStorage.getItem('posbee_lang')}`;
            },
            geDictionary() {
                getDict({
                    code: 'MANAGE_PAYMENT_INFO_BUTTON'
                }).then(res => {
                    if (res.codeValue.length) {
                        this.showButton = res.codeValue[0].showButton
                    }
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .mealWrp {
        width: 100%;
        background-color: #FFF8F3;
        border-radius: 0.28rem;
        display: flex;
        align-items: flex-start;

        &--imageWrp {
            width: 3.42rem;
            height: 3.42rem;
            background-color: #ffeadb;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;

            &-image {
                width: 2.28rem;
            }
        }
    }

    ::v-deep .el-dialog__body {
        padding: 30px 0 0 0;
    }
</style>
