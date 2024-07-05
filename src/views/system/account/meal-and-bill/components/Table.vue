<template>
    <div class="default-card pb-40 mt-12">
        <div class="p-40">
            <div class="d-flex justify-content-between">
                <!--账单记录-->
                <LineTitle :title="$t('billingRecord')"></LineTitle>
                <!-- <b-button
          variant="primary"
          size="sm"
          @click="$bus.$emit('underDevelopment')">
          {{$t('billingEmailSetup')}}
        </b-button> -->
            </div>
            <b-row class="mt-20 d-flex flex-wrap">
                <b-col lg="4" md="4" sm="12">
                    <!--订单号-->
                    <b-form-group :label="$t('orderNumber')" label-for="input-default">
                        <b-form-input :placeholder="$t('placeholder.enterContent')" />
                    </b-form-group>
                </b-col>
                <b-col lg="8" md="8" sm="12">
                    <!--付款时间-->
                    <b-form-group class="ml-16 flex-fill" :label="$t('paymentTime')" label-for="input-default">
                        <!--开始日期 / 结束日期 -->
                        <el-date-picker
                            v-model="paymentTime"
                            type="datetimerange"
                            align="right"
                            :start-placeholder="$t('startDate')"
                            :end-placeholder="$t('endDate')"
                            :default-time="['12:00:00', '08:00:00']"
                        ></el-date-picker>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="8" md="8" sm="12">
                    <!--生效时间-->
                    <b-form-group :label="$t('effectiveTime')" label-for="input-default">
                        <el-date-picker
                            v-model="paymentTime"
                            type="datetimerange"
                            align="right"
                            :start-placeholder="$t('startDate')"
                            :end-placeholder="$t('endDate')"
                            :default-time="['12:00:00', '08:00:00']"
                        ></el-date-picker>
                    </b-form-group>
                </b-col>
                <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end align-items-start pt-24">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="flex-fill" @click="$bus.$emit('underDevelopment')">{{ $t('query') }}</b-button>
                    <!--重置-->
                    <b-button class="resetBtn flex-fill cancel-btn ml-20" variant="outline-primary">{{ $t('reset') }}</b-button>
                </b-col>
            </b-row>
        </div>
        <b-table responsive="lg" :items="tableData" :fields="tableColumns" show-empty :empty-text="$t('tableNoData')">
            <template #cell(userInfo)="{ item }">
                <div class="color333">李磊</div>
                <div class="color999">1363121212</div>
            </template>
            <template #cell(tableInfo)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">A3(5)</div>
                    <div class="color333">5号桌</div>
                </div>
            </template>
            <template #cell(arrivalTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">07:58:11 PM</div>
                    <div class="color999">2022-12-31</div>
                </div>
            </template>
            <template #cell(submitTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">01 时45 分33 秒</div>
                    <div style="color: #999999">10-20分钟</div>
                </div>
            </template>
            <template #cell(orderStatus)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">已入座</div>
                    <div class="color999">部分到达</div>
                </div>
            </template>
            <template #cell(source)="{ item }">
                <div class="color333 ws-noWrp">门店取号</div>
            </template>
            <template #cell(remark)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">客户: 随风倒十分发士大夫的</div>
                    <div class="color333">商户: 傻傻的发呆士大夫十分是</div>
                </div>
            </template>
            <template #cell(actions)="data" class="ws-noWrp">
                <!--详情-->
                <b-button variant="flat-primary" class="p-0" @click="detailModalFun">{{ $t('details') }}</b-button>
                <!--下载账单-->
                <b-button variant="flat-primary" class="p-0 ml-16" @click="">{{ $t('downloadBill') }}</b-button>
                <!--发至邮箱-->
                <b-button variant="flat-primary" class="p-0 ml-16" @click="">{{ $t('sendEmail') }}</b-button>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="" />
        <DetailModal ref="DetailModal" />
        <EmailSetModal ref="EmailSetModal" />
    </div>
</template>

<script>
import DetailModal from './DetailModal.vue';
import EmailSetModal from './EmailSetModal.vue';

export default {
    components: {
        DetailModal,
        EmailSetModal
    },
    data() {
        return {
            perPage: 5,
            currentPage: 1,
            totalRows: 1,
            tableColumns: [
                //客户信息
                { key: 'userInfo', label: this.$t('customerInfo') },
                //桌位信息
                { key: 'tableInfo', label: this.$t('tableInfo') },
                //到店时间
                { key: 'arrivalTime', label: this.$t('arrivalTime') },
                //提交时间
                { key: 'submitTime', label: this.$t('creatTime') },
                //订单状态
                { key: 'orderStatus', label: this.$t('orderStatus') },
                //来源渠道
                { key: 'source', label: this.$t('source') },
                //备注
                { key: 'remark', label: this.$t('remark') },
                //操作
                { key: 'actions', label: this.$t('actions') }
            ],
            tableData: [
                // {userInfo: 40, tableInfo: 'Dickerson', arrivalTime: 1673329325639, lastActive: 'Job'}
            ],
            paymentTime: ''
        };
    },
    methods: {
        detailModalFun() {
            this.$refs['DetailModal'].visible = true;
        }
    }
};
</script>

<style lang="scss" scoped></style>
