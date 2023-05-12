<template>
    <div class="defalut-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="退款订单"></SubTitle>
            <div>
                <b-button size="md" variant="primary">导出</b-button>
            </div>
        </div>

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
                    <!--退款状态-->
                    <b-form-group label="退款状态" label-for="input-default">
                        <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="orderStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款方式-->
                    <b-form-group label="退款方式" label-for="input-default">
                        <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="orderStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款原因-->
                    <b-form-group label="退款原因" label-for="input-default">
                        <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="orderStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--操作人-->
                    <b-form-group label="操作人" label-for="input-default">
                        <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameAndMobile')" />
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

        <div>
            <b-table class="mt-40" :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id"
                no-sort-reset :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" hover :empty-text="$t('tableNoData')">
                <template v-slot:head(check)="{ item }">
                    <b-form-checkbox v-model="kewords" @change=""></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox-group v-model="kewords" @change="checkboxChangeFun">
                        <b-form-checkbox :value="item.id"></b-form-checkbox>
                    </b-form-checkbox-group>
                </template>

                <template #cell(actions)="{ item }">
                    <b-button variant="flat-primary" class="p-0" @click="visible = true">详情</b-button>
                </template>
                <template v-slot:head(set)="{ item }">
                    <TableSet :headerType="1" :defaultColumns="defaultColumns" @change="tableHeaderChange">
                    </TableSet>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => { }" />

        </div>

        <Modal v-model="visible" modalType="detail" title="退款详情页" @confirm="" @cancel="visible = false">
            <LineTitle title="退款订单详情"></LineTitle>
            <b-form @submit.prevent class="mt-1">
            <b-row>
                <b-col cols="12" v-for="(item, index) in refundInfoForm" :key="index">
                    <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                        <b-form-input id="refundmodalInput" v-model="item.text" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>
        </Modal>
    </div>
</template>
<script>

import vSelect from 'vue-select'
export default {
    components: {

        vSelect
    },
    data() {
        return {
            visible: false,
            datePicker: [],
            totalData: [],
            totalRows: [],
            selectedArr: [],
            tableData: [
                { id: 1, name: '111', sort: 1, createdTime: Date.now() },
                { id: 2, name: '111', sort: 2, createdTime: Date.now() },
                { id: 3, name: '111', sort: 3, createdTime: Date.now() },
            ],
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                { key: 'createdTime', label: '提交时间', i18Label: 'createdTime', active: true },
                { key: 'number', label: '退款单号', i18Label: 'number', active: true },
                { key: 'orderNumber', label: '订单号', i18Label: 'orderNumber', active: true },
                { key: 'customerInfo', label: '客户信息', i18Label: 'customerInfo', active: true },
                { key: 'orderDetail', label: '退款金额', i18Label: 'orderDetail', active: true },
                { key: 'total', label: '退款状态', i18Label: 'total', active: true },
                { key: 'eatWay', label: '退款原因', i18Label: 'eatWay', active: true },
                { key: 'actions', label: '操作', i18Label: 'actions', active: true },
                { key: 'set', label: '', i18Label: '', active: true, width: '50px' },
            ],
            refundInfoForm:[
            { label: '退款单号', text: "20221231058265" },
            { label: '单号', text: "20221231058265" },
            { label: '订单号', text: "20221231058265" },
            { label: '客户信息', text: "20221231058265" },
            { label: '退款状态', text: "20221231058265" },
            { label: '退款方式', text: "20221231058265" },
            { label: '退款金额', text: "20221231058265" },
            ],
            defaultColumns:[],
            kewords:'',
            orderStatus: false,
            orderStatusOPtions:[]

        };
    },
    methods: {
        mobileDateChange() { },
        tableHeaderChange() { },
        checkboxChangeFun() { },
    }
}


</script>
<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';
#refundmodalInput {
    border: none !important;
}
::v-deep .col-form-label {
    color: #999999 !important;
}
.defalut-card{
    background-color: #fff;
}
</style>