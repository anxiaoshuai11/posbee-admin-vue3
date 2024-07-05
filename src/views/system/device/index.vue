<template>
    <div>
        <SubTitle :title="$t('deviceSetting')" class="mb-2"></SubTitle>
        <div class="default-card px-40 pt-40 pb-20 p-xs-28">
            <b-row>
                <b-col cols="12" lg="3" md="4">
                    <!--设备信息-->
                    <b-form-group :label="$t('deviceInfo')" label-for="input-default">
                        <b-form-input v-model="form.keyword" :placeholder="$t('placeholder.enterDeviceCode')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4">
                    <!--使用状态-->
                    <b-form-group :label="$t('userStatus')" label-for="input-default">
                        <v-select v-model="form.status" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="userStatusOptions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4" class="d-flex align-items-start pt-24">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" @click="resetForm" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </div>
        <Table :tableData="tableData" :totalRows="totalRows"></Table>
    </div>
</template>

<script>
import vSelect from 'vue-select';
import Table from './components/Table';
import { mapState } from 'vuex';
import { device_list } from '@/api/modules/setting';

export default {
    components: {
        vSelect,
        Table
    },
    data() {
        this.userStatusOptions = [
            //所有状态
            { label: this.$t('allStates'), value: '' },
            //未配对
            { label: this.$t('unpaired'), value: 0 },
            //已配对
            { label: this.$t('paired'), value: 1 }
        ];
        return {
            form: {
                keyword: '',
                status: { label: this.$t('allStates'), value: '' }
            },
            tableData: [],
            totalRows: 0,
            pagination: {
                pageSize: 10,
                pageNum: 1
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        deviceStatus() {
            let obj = this.userStatusOptions.find((item) => item.value === this.form.status.value);
            return obj ? obj.value : '';
        }
    },
    mounted() {
        this.getDeviceList();
        this.$bus.$on('updateDeviceList', (pagination) => {
            if (pagination) {
                this.pagination = pagination;
            }
            this.getDeviceList();
        });
    },
    beforeDestroy() {
        this.$bus.$off('updateDeviceList');
    },
    methods: {
        getDeviceList() {
            device_list({
                keyword: this.form.keyword,
                merchantId: this.userInfo.merchantId,
                status: this.deviceStatus,
                ...this.pagination
            }).then((res) => {
                this.tableData = res.list;
                this.totalRows = res.total;
            });
        },
        queryList() {
            this.pagination.pageNum = 1;
            this.getDeviceList();
        },
        resetForm() {
            this.form = {
                keyword: '',
                status: { label: this.$t('allStates'), value: '' }
            };
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';
</style>
