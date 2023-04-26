<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="在线点餐订单"></SubTitle>
            <div>
                <b-button size="md" variant="primary">导出</b-button>
            </div>
        </div>
        <b-form class="w-100 px-40 pt-40">
        <b-row>
        <b-col cols="6" md="3">
          <!--订单号-->
          <b-form-group
            :label="$t('orderNumber')"
            label-for="input-default"
          >
            <b-form-input v-model="kewords" :placeholder="$t('placeholder.orderNumber')"/>
          </b-form-group>
        </b-col>
        <b-col cols="6" md="3">
          <!--客户信息-->
          <b-form-group
            :label="$t('customerInfo')"
            label-for="input-default"
          >
          <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameAndMobile')"/>
          </b-form-group>
        </b-col>
        <b-col cols="6" md="3">
          <!--订单状态-->
          <b-form-group
            :label="$t('orderStatus')"
            label-for="input-default"
          >
          <v-select
              v-model="orderStatus"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="label"
              :options="orderStatusOPtions"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
        <b-col cols="6" md="3">
            <!--支付状态-->
            <b-form-group
            :label="$t('paymentStatus')"
            label-for="input-default"
          >
            <v-select
              v-model="source"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="label"
              :options="sourceOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
        </b-row>

        <b-row> 
        <b-col cols="6" md="3">
          <!--支付方式-->
          <b-form-group
            :label="$t('paymentMethods')"
            label-for="input-default"
          >
            <v-select
              v-model="paymentMethods"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="label"
              :options="paymentMethodsOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
        <b-col cols="6" md="3">
          <!--下单时间-->
            <b-form-group
            :label="$t('timeofOrder')"
            label-for="input-default"
          >
          <!--开始日期 / 结束日期-->
              <el-date-picker
                v-model="datePicker"
                type="datetimerange"
                style="width: 480px"
                align="right"
                :start-placeholder="$t('startDate')"
                :end-placeholder="$t('endDate')"
                format="yyyy-MM-dd hh:mm:ss A"
                :default-time="['12:00:00', '08:00:00']">
              </el-date-picker>
          </b-form-group>

         
        </b-col>
        <b-col class="d-flex align-items-center flex-wrap">
            <div class="ml-lg-4 ml-md-1 ml-sm-0" style="margin-top:0.1rem">
            <!--查询-->
            <b-button
              v-ripple.400="'rgba(255, 255, 255, 0.15)'"
              variant="primary"
              class="w-94"
              @click="queryList"
            >
              {{$t('query')}}
            </b-button>
            <!--重置-->
            <b-button
              class="resetBtn w-94 cancel-btn"
              @click="resetSearchBtn"
              variant="outline-primary">{{$t('reset')}}
            </b-button>
          </div>
        </b-col>
        
        
        </b-row>
        </b-form>


        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-1">
            <template slot="right">
               
            </template>
        </Tab>

        <All v-show="activeIndex === 0"></All>
        
    </div>
</template>

<script>
import All from './components/all.vue'
    export default{
        components:{All},
        data() {
            return {
                tabArr: [
                    { text: '全部记录'},
                    { text: '在线点餐'},
                    { text: '门店POS点餐'},
                ],
                activeIndex: 0,
                //所有状态
                orderStatus: {label: this.$t('allStates')},
                orderStatusOPtions:[],
                paymentMethods:{},
                paymentMethodsOption:[],
                datePicker: [],
            };
        },
    }

</script>
<style lang="scss" scoped>
 .resetBtn {
    margin-left: 20px;
  }
</style>