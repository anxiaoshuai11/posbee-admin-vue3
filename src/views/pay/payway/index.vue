<template>
    <div class="default-card p-md-40 p-lg-40 mt-2">
        <LineTitle title="线上支付方式"></LineTitle>
        <ul class="mt-1">
            <!-- <b-media tag="li" class="email-media-list-item" vertical-align="center">
                <template v-slot:aside>
                    <b-form-checkbox v-model="checked" value="1" />
                </template>
                <h5 class="mt-0 mb-1">店内支付</h5>
                <p class="mb-0 color999">
                    选中店内支付后，客户需要到店内进行支付
                </p>
            </b-media>

            <b-media tag="li" class="email-media-list-item" vertical-align="center">
                <template v-slot:aside>
                    <b-form-checkbox v-model="checked" value="2" />
                </template>

                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h5 class="mt-0 mb-1">CardPointe</h5>
                        <p class="mb-0 colorFF3A3A">
                            该功能还未开启，请咨询您的客服经理，协助您开启功能
                        </p>
                    </div>
                    <div @click="visible = true">
                        <i class="el-icon-service color695AFF"></i>
                    </div>
                </div>
            </b-media> -->
            <b-media v-for="(item, index) in channelList" tag="li" class="email-media-list-item" vertical-align="center">
                <template v-slot:aside>
                    <b-form-checkbox :checked="item.enable === 1? 'true' : 'false'" :value="item.enable" @change="checkboxChangeFun" />
                </template>


                <div v-if="item.payChannelType === 1">
                    <h5 class="mt-0 mb-1">{{item.payChannelName}}</h5>
                    <p class="mb-0 color999">
                        选中店内支付后，客户需要到店内进行支付
                    </p>
                </div>
                <div class="d-flex justify-content-between align-items-center" v-if="item.payChannelType === 2">
                    <div>
                        <h5 class="mt-0 mb-1">{{ item.payChannelName }}</h5>
                        <p class="mb-0 colorFF3A3A">
                            该功能还未开启，请咨询您的客服经理，协助您开启功能
                        </p>
                    </div>
                    <div @click="visible = true">
                        <i class="el-icon-service color695AFF"></i>
                    </div>
                </div>
            </b-media>

        </ul>
        <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>


        <!-- 客服电话 -->
        <Modal v-model="visible" title="客服电话" size="md" confirmText="我知道了" @confirm="visible = false"
            @cancel="visible = false">
            <b-row class="mb-20 mt-20 servePhone">
                <b-col cols="12" md="12">
                    <b-link class="font-weight-bolder" style="font-size: 1.5rem;">123456789</b-link>
                </b-col>
            </b-row>
        </Modal>
    </div>
</template>
  
<script>
import {
    payment_channel
} from '@/api/modules/pay'
import { mapState } from 'vuex'
export default {
    components: {},
    data() {
        return {
            checked: 1,
            visible: false,
            channelList: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        this.showLoading = true
        this.getPaymentChannel()
    },
    methods: {
        //获取支付方式
        getPaymentChannel() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            payment_channel({
                ...params

            }).then(res => {
                console.log(res);
                this.channelList = res
                this.showLoading = false
            }).catch(err => {
                this.showLoading = false
            })
        },
        checkboxChangeFun(e){
            console.log(e, "选中？");
        },
        saveIntervalBtn() {
            console.log(this.channelList, "channelList");
         }
    }

}
</script>
  
<style lang="scss" scoped>
.email-media-list-item {
    border: 1px solid #e6e6e6;
    padding: 20px;
    width: 56rem;
}

ul {
    padding-left: 0 !important;
}

.servePhone {
    text-align: center;
}

.el-icon-service {
    font-size: 2rem;
}
</style>
  
  