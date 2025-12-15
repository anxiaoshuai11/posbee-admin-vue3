<template>
    <div>
        <div class="d-flex justify-content-between align-items-center">
            <div class="subWrp d-flex align-items-center">
                <div class="cursor-pointer" @click="close">
                    <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </div>
                <div class="title">{{ $t('tipPoolPreview') }}</div>
            </div>
            <b-button variant="primary" @click="close">{{ $t('changeTipRule') }}</b-button>
        </div>
        <!-- https://demos.pixinvent.com/vuexy-vuejs-admin-template-vue2/demo-1/components/tab -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <el-date-picker class="mb-12" v-model="params.time" value-format="yyyy/MM/dd" :clearable="false" type="date" @change="timeChange"></el-date-picker>
            <b-tabs content-class="mt-2" @input="onTabChange">
                <b-tab v-for="it in tipPoolList" :key="it.id" :title="it.name"></b-tab>
            </b-tabs>
            <!-- 时间区间、小费池投入金额、参与分配的员工  按员工|按角色 -->
            <div class="d-flex justify-content-between" style="align-items: end">
                <div class="d-flex align-items-center">
                    <div class="common-box">
                        <div class="color666 mb-12">{{ $t('timeRange') }}</div>
                        <div>{{ startTime }} - {{ endTime }}</div>
                    </div>
                    <div class="common-box">
                        <div class="color666 mb-12">{{ $t('tipPoolInnerAmount') }}</div>
                        <div>{{ dealPrice(tipPoolDetail.tipPoolAmount) }}</div>
                    </div>
                    <div class="common-box">
                        <div class="color666 mb-12">{{ $t('joinAllocateEmployee') }}</div>
                        <div>{{ tipPoolDetail.tipPoolEmployeeCount }}</div>
                    </div>
                </div>
                <div>
                    <b-form-radio-group
                        v-model="params.type"
                        class="mr-12"
                        button-variant="outline-primary"
                        :options="[
                            { text: $t('forEmployee'), value: 1 },
                            { text: $t('forRole'), value: 2 }
                        ]"
                        buttons
                        name="radios-btn-default"
                    />
                </div>
            </div>
            <!-- 表格 -->
            <b-table
                ref="blackListTable"
                class="position-relative mt-2"
                :items="params.type == 1 ? tipPoolDetail.tipPoolEmployeePreviewList : tipPoolDetail.tipPoolRolePreviewList"
                responsive
                :fields="params.type == 1 ? tableColumns : tableColumns2"
                primary-key="id"
                show-empty
                :empty-text="$t('tableNoData')"
            >
                <template #cell(preDistributionAmount)="{ item }">
                    {{ dealPrice(item.preDistributionAmount) }}
                </template>
                <template #cell(postDistributionAmount)="{ item }">
                    {{ dealPrice(item.postDistributionAmount) }}
                </template>
                <template #cell(preTipAmount)="{ item }">
                    {{ dealPrice(item.preTipAmount) }}
                </template>
                <template #cell(postTipAmount)="{ item }">
                    {{ dealPrice(item.postTipAmount) }}
                </template>
                <template #cell(actions)="{ index }">
                    <b-button variant="flat-primary" class="p-0" @click="openDetailModal(index)">{{ $t('view') }}</b-button>
                </template>
                <template v-slot:empty>
                    <div class="empty-table">
                        <img src="@/assets/image/report/nodata.svg" alt="" />
                        {{ $t('noMoreData') }}
                    </div>
                </template>
            </b-table>
        </div>

        <tipDetailModal ref="tipDetailModal" />
    </div>
</template>
<script>
import TipDetailModal from './TipDetailModal.vue';
import { mapState } from 'vuex';
import { tip_pool_list, get_preview_tip_pool_detail } from '@/api/modules/pay';
export default {
    data() {
        return {
            params: {
                time: Date.zoneDate().format('YYYY/MM/DD'),
                type: 1
            },
            total: 1,
            tableColumns: [
                {
                    key: 'employeeName',
                    label: this.$t('employee')
                },
                {
                    key: 'roleName',
                    label: this.$t('role')
                },
                {
                    key: 'workHours',
                    label: this.$t('workingHours')
                },
                {
                    key: 'preDistributionAmount',
                    label: this.$t('allocateBeforeTipTotal')
                },
                {
                    key: 'postDistributionAmount',
                    label: this.$t('allocateAfterTipTotal')
                },
                {
                    key: 'actions',
                    label: this.$t('details')
                }
            ],
            tableColumns2: [
                {
                    key: 'roleName',
                    label: this.$t('role')
                },
                {
                    key: 'clockInNum',
                    label: this.$t('clockNum')
                },
                {
                    key: 'workHours',
                    label: this.$t('workingHours')
                },
                {
                    key: 'preTipAmount',
                    label: this.$t('allocateBeforeTipTotal')
                },
                {
                    key: 'postTipAmount',
                    label: this.$t('allocateAfterTipTotal')
                }
            ],
            tipPoolList: [],
            currentTipPoolId: null,
            tipPoolDetail: {},
            startTime: '',
            endTime: ''
        };
    },
    components: { tipDetailModal: TipDetailModal },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    async mounted() {
        await this.getTipPool();
        if (this.tipPoolList.length > 0) {
            this.currentTipPoolId = this.tipPoolList[0].id;
        }
    },
    methods: {
        close() {
            this.$router.replace({
                name: 'pay-set',
                params: {
                    tabIndex: 4
                }
            });
        },
        openDetailModal(index) {
            this.$refs.tipDetailModal.openModal(this.tipPoolDetail.tipPoolEmployeePreviewList, index);
        },
        async getTipPool() {
            let data = await tip_pool_list({ merchantId: this.merchantDetail.merchantId });
            this.tipPoolList = data.map((it) => ({ name: it.name, id: it.id, startTime: it.startTime, endTime: it.endTime }));
        },
        getList() {
            get_preview_tip_pool_detail({
                date: this.params.time,
                merchantId: this.merchantDetail.merchantId,
                tipPoolId: this.currentTipPoolId
            }).then((data) => {
                this.tipPoolDetail = data;
            });
        },
        onTabChange(index) {
            this.currentTipPoolId = this.tipPoolList[index].id;
            this.startTime = this.tipPoolList[index].startTime;
            this.endTime = this.tipPoolList[index].endTime;
            this.getList();
        },
        timeChange() {
            this.getList();
        }
    }
};
</script>
<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
    line-height: 24px;
    color: #333333;
}
.common-box {
    border: 1px solid #ededed;
    padding: 20px;
    border-radius: 10px;
    margin-right: 20px;
}
@media screen and (max-width: 576px) {
    .title {
        font-size: 16px;
    }
}
</style>
