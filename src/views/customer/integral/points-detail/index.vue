<template>
    <div class="default-card pb-24">

        <b-form class="px-40 pt-40">
            <b-row>
                <b-col cols="12" md="4">
                    <!--订单号-->
                    <b-form-group :label="$t('orderNumber')" label-for="input-default">
                        <b-form-input v-model="kewords" :placeholder="$t('placeholder.orderNumber')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--客户信息-->
                    <b-form-group :label="$t('customerInfo')" label-for="input-default">
                        <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameAndMobile')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--订单状态-->
                    <b-form-group :label="$t('orderStatus')" label-for="input-default">
                        <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="orderStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>

            </b-row>



            <b-row>
                <b-col class="d-flex align-items-center flex-wrap">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--提交时间-->
                    <b-form-group :label="$t('timeofOrder')" label-for="input-default" class="xs-dis-none">
                        <!--开始日期 / 结束日期-->
                        <el-date-picker v-model="datePicker" type="datetimerange" style="width: 460px" align="right"
                            :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A" :default-time="['12:00:00', '08:00:00']">
                        </el-date-picker>
                    </b-form-group>
                    <div class="ml-lg-4 ml-md-1 ml-sm-0">
                        <!--查询-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94"
                            @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{
                            $t('reset') }}
                        </b-button>
                    </div>
                </b-col>
            </b-row>
        </b-form>

        <!-- table -->
        <b-table ref="refUserListTable" class="position-relative" :items="list" responsive :fields="tableColumns"
            primary-key="id" show-empty :empty-text="$t('tableNoData')">
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
                    <b-form-checkbox :value="item.id"></b-form-checkbox>
                </b-form-checkbox-group>
            </template>
            <!-- Column: User -->
            <template #cell(customerInfo)="data">
                <b-media vertical-align="center" style="align-items: center">
                    <template #aside>
                        <b-avatar size="32" :src="data.item.avatar" variant="light-primary" />
                    </template>
                    <div>{{ data.item.username }}</div>
                    <small class="text-muted">+{{ data.item.mobile }}</small>
                </b-media>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => { }" />

    </div>
</template>
<script>
import {
    BCard,
    BRow,
    BCol,
    BFormInput,
    BButton,
    BTable,
    BMedia,
    BAvatar,
} from 'bootstrap-vue'
import vSelect from 'vue-select'
import { getCustomerList } from '@/api/modules/customer'
export default {
    components: {
        BCard,
        BRow,
        BCol,
        BFormInput,
        BButton,
        BTable,
        BMedia,
        BAvatar,
        vSelect,
    },
    data() {
        return {
            queryParams: {
                isOpenSms: this.$t('all'),
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10,
                },
            },
            property: 'value',
            list: [
                { customerInfo: { avatar: '', username: "lili", mobile: "215011" }, actionsType: "霸王餐", dayTime: "2022-12-09 09:26 PM" },
            ],
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                { key: 'customerInfo', label: this.$t('customerInfo') },
                { key: 'actionsType', label: this.$t('actionsType') },
                { key: 'pointsChanges', label: this.$t('pointsChanges') },
                { key: 'excess', label: this.$t('excess') },
                { key: 'dayTime', label: this.$t('dayTime') },
                { key: 'operationDetails', label: this.$t('operationDetails'), },
            ],
        };
    },
    mounted() {
        this.getCustomerList()
    },
    methods: {
        getCustomerList() {
            const params = JSON.parse(JSON.stringify(this.queryParams))
            //All
            if (params.isOpenSms == this.$t('all')) {
                params.isOpenSms = 2
            } else if (params.isOpenSms == this.$t('Yes')) {
                //Yes
                params.isOpenSms = 1
            } else if (params.isOpenSms == this.$t('No')) {
                //No
                params.isOpenSms = 0
            }
            getCustomerList(params).then((res) => {
                this.totalUsers = res.total
                // this.list = res.records
                console.log(res.list, "00000");
                this.list = res.list
            })
        },
        checkboxChangeFun() { },
    }
}


</script>
<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}
</style>