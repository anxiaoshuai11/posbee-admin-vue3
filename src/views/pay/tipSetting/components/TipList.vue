<template>
    <!-- 拖拽demo -->
    <draggable v-model="sortList" group="categoryArr" animation="300" dragClass="dragClass" handle=".cursor-pointer" ghostClass="ghostClass" chosenClass="chosenClass" @change="onDragChange">
        <div class="drag-item" v-for="(item, rowIndex) in sortList" :key="rowIndex">
            <div class="d-flex align-items-center justify-content-between">
                <div class="d-flex align-items-center">
                    <feather-icon icon="ListIcon" size="26" class="cursor-pointer mr-12" />
                    <span class="collate-plan">{{ item.name }}</span>
                    <b-form-checkbox class="ml-2" v-model="item.status" name="check-button" switch inline :value="1" :unchecked-value="0" @change="updateStatus(item)"></b-form-checkbox>
                    <small class="mt-2p">{{ item.startTime }} - {{ item.endTime }}</small>
                </div>
                <div>
                    <b-button variant="flat-primary" class="p-0" @click="editTipPool(item.id)">
                        <feather-icon icon="Edit3Icon" size="14" />
                        {{ $t('edit') }}
                    </b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteTipPool(item.id)">
                        <feather-icon icon="Trash2Icon" size="14" />
                        {{ $t('delete') }}
                    </b-button>
                </div>
            </div>
            <div class="line mt-12 mb-12"></div>
            <div class="d-flex justify-content-between">
                <div class="server_left">
                    <div class="fw-600">{{ $t('contributor') }}</div>
                    <div class="d-flex flex-item align-items-center" v-for="con in item.contributors" :key="con.id">
                        <div class="d-flex align-items-center">
                            <div class="blue-dot mr-8"></div>
                            <div>
                                <span v-for="(name, index) in con.contributorName" :key="`name${index}`">
                                    {{ name }}
                                    <span v-show="index + 1 < con.contributorName.length">,</span>
                                </span>
                                ：
                            </div>
                        </div>
                        <div class="d-flex align-items-center" style="min-width: 300px; flex: 1">
                            <div class="flex-shrink-0">{{ con.contributionRate }}% of</div>
                            <p-cascader class="w-full custom-cascader" v-model="con.sourceType" :options="resourceList" :show-all-levels="false" :props="props" disabled></p-cascader>
                        </div>
                    </div>
                </div>
                <div class="server_right">
                    <div class="fw-600">{{ $t('winner') }}</div>
                    <Echarts
                        v-show="item.beneficiaries.length > 0"
                        :key="`echarts${item.id}`"
                        :type="item.groupRules && item.groupRules.distributionType ? item.groupRules.distributionType : 1"
                        :data="item.beneficiaries"
                    />
                </div>
            </div>
        </div>
        <div class="empty-table" v-show="sortList.length == 0">
            <img src="@/assets/image/report/nodata.svg" alt="" />
            {{ $t('noMoreData') }}
        </div>
    </draggable>
</template>
<script>
import draggable from 'vuedraggable';
import Echarts from './Echarts.vue';
import { tip_pool_list, get_tip_pool_resource, delete_tip_pool, sort_tip_pool, update_tip_pool_status } from '@/api/modules/pay';
import { mapState } from 'vuex';
export default {
    components: {
        draggable,
        Echarts
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getPoolList();
        get_tip_pool_resource({ merchantId: this.merchantDetail.merchantId }).then((data) => {
            this.resourceList = data;
        });
    },
    data() {
        return {
            props: {
                multiple: true
            },
            sortList: [],
            resourceList: []
        };
    },
    methods: {
        getPoolList() {
            tip_pool_list({ merchantId: this.merchantDetail.merchantId }).then((data) => {
                this.sortList = data.map((it) => ({
                    ...it,
                    contributors: it.contributors.map((c) => ({ ...c, sourceType: JSON.parse(c.sourceType) }))
                }));
            });
        },
        deleteTipPool(id) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('confirm.delete'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    delete_tip_pool(id)
                        .then((res) => {
                            showSubmitLoading(false);
                            hideModal(false);
                            this.$message.success();
                            this.getPoolList();
                        })
                        .catch(() => {
                            hideModal(false);
                            showSubmitLoading(false);
                            this.getPoolList();
                        });
                }
            });
        },
        editTipPool(id) {
            this.$router.push({ name: 'change-tip-pool', query: { id } });
        },
        onDragChange() {
            const list = this.sortList.map((sort, index) => ({ id: sort.id, executionOrder: index }));
            sort_tip_pool(list)
                .then((res) => {
                    this.$message.success();
                })
                .catch(() => {
                    this.getPoolList();
                });
        },
        updateStatus(item) {
            update_tip_pool_status(item.id, item.status)
                .then((res) => {
                    this.$message.success();
                })
                .catch(() => {
                    this.getPoolList();
                });
        }
    }
};
</script>
<style lang="scss" scoped>
.drag-item {
    border: 1px solid #ededed;
    padding: 10px 20px;
    margin-bottom: 10px;
    border-radius: 10px;
    .mt-2p {
        margin-top: 5px;
    }
    .collate-plan {
        font-size: 16px;
        font-weight: bold;
    }
    .server_left {
        width: 50%;
        border-right: 1px solid #ededed;
        margin-right: 10px;
    }
    .server_right {
        width: 50%;
    }
    .flex-item {
        flex-wrap: wrap;
    }
    .blue-dot {
        width: 8px;
        height: 8px;
        background-color: #007bff;
        border-radius: 50%;
        flex-shrink: 0;
    }
}
</style>
