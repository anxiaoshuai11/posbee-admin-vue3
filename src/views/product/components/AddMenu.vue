<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="cancel">
        <b-row>
            <b-col class="px-32">
                <div class="option-title">{{ $t('baseInfo') }}</div>
                <validation-observer ref="form" tag="form">
                    <b-form-group class="form-group-required" :label="$t('menuName')">
                        <validation-provider #default="{ errors }" :name="$t('menuName')" vid="classification" rules="required">
                            <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                                <b-form-input v-model="form.name" :placeholder="$t('menuGroupNameRequire')" maxlength="100" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                    <div class="ml-12 mr-8 mb-8">{{ $t('menudes') }}</div>
                    <b-form-textarea class="mb-32" v-model="form.description" :placeholder="$t('menudes')" rows="3" maxlength="800" />
                </validation-observer>
                <div class="option-title">{{ $t('sellTime') }}</div>
                <b-form-radio-group class="mb-32" v-model="salesTimeType">
                    <b-form-radio class="mr-40" v-for="item in salesTimeOptions" :key="item.value" :value="item.value" @change="saleTimeChange">
                        {{ item.text }}
                    </b-form-radio>
                </b-form-radio-group>
                <TimeTable :showPrice="false" v-if="salesTimeType === 2 && timeTable.length" :tableData="timeTable" @edit="editTimeFun" @delete="deleteTimeFun"></TimeTable>
                <!-- 点餐渠道改版 -->
                <div class="option-title">{{ $t('orderingChannelsDishes') }}</div>
                <b-form-checkbox-group v-model="selectedChannels">
                    <b-form-checkbox class="mr-40" v-for="item in channelArr" :key="item.id" :value="item.id" :disabled="item.id === 5" @change="(val) => selectedChannelsChange(val, item.id)">
                        {{ item.name }}
                    </b-form-checkbox>
                </b-form-checkbox-group>
                <div class="d-flex align-items-center py-20 pl-12 mt-20 color-f6f6f6" v-if="hasOnline">
                    <span class="mr-10">{{ $t('onlineOrderSupportBusiness') }}</span>
                    <b-form-checkbox-group v-model="selectedWays">
                        <b-form-checkbox class="mr-40" v-for="item in onlineWays" :key="item.id" :value="item.id">
                            {{ item.name }}
                        </b-form-checkbox>
                    </b-form-checkbox-group>
                </div>
                <!-- 当处于非可售时段时，POS端是否可点餐 -->
                <div class="option-title mt-20">{{ $t('allowPosOrderOffSaleTime') }}</div>
                <b-form-radio-group class="mt-20" v-model="allowPosOrderOffSaleTime">
                    <b-form-radio class="mr-40" :key="1" :value="1">{{ $t('orderingAvailable') }}</b-form-radio>
                    <b-form-radio :key="0" :value="0">{{ $t('orderingUnavailableWithAuth') }}</b-form-radio>
                </b-form-radio-group>
            </b-col>
        </b-row>
        <AddTimeModal ref="AddTimeModal" :showPrice="false" :availableType.sync="availableType" :modalTitle="modalTitle" @cancel="timeModalCancelFun" :timeTable.sync="timeTable"></AddTimeModal>
    </Modal>
</template>

<script>
import { menu_creat, menu_update, menu_channel, menu_detail } from '@/api/modules/product.js';
import TimeTable from '@/views/product/components/TimeTable';
import AddTimeModal from '@/views/product/components/AddTimeModal';
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';

export default {
    components: {
        TimeTable,
        AddTimeModal
    },
    props: {
        title: {
            //弹窗名
            type: String,
            default: i18n.t('addNew')
        }
    },
    data() {
        return {
            visible: false,
            form: {},
            modalTitle: i18n.t('addTime'),
            //指定售卖时段
            timeTable: [],
            //按周还是按天
            availableType: 1,
            salesTimeType: 1, // 售卖时间类型 1:全部时间 2:指定时间
            salesTimeOptions: [
                // 售卖时间选项
                { value: 1, text: i18n.t('allTime') },
                { value: 2, text: i18n.t('specificTime') }
            ],
            //服务端返回的渠道数据
            channelArr: [],
            selectedChannels: [],
            onlineWays: [],
            selectedWays: [2, 3, 4, 14],
            //当处于非可售时段时，POS端是否可点餐
            allowPosOrderOffSaleTime: 1
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['menuType', 'editMenuId']),
        //勾选的渠道ids，用于表单提交
        channelIds() {
            if (this.hasOnline) {
                return [...this.selectedChannels, ...this.selectedWays];
            } else {
                return [...this.selectedChannels];
            }
        },
        hasOnline() {
            return this.selectedChannels.includes(1);
        }
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.getChannelList();
                    if (this.editMenuId) this.getMenuDetail();
                } else {
                    this.form = {};
                }
            }
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        //点餐渠道
        getChannelList() {
            menu_channel(this.merchantDetail.merchantId).then((res) => {
                this.channelArr = res;
                this.onlineWays = this.channelArr[2].list;
                if (!this.editMenuId) {
                    this.selectedChannels = [5, 6, 1];
                }
            });
        },
        //菜单详情
        getMenuDetail() {
            menu_detail(this.editMenuId).then((res) => {
                let { name, description, salesTimeType, salesTime, channelList } = res;
                if (this.title === this.$t('copyMenu')) {
                    // 匹配最后一个 "copy" 后的数字并加一
                    name = this.$copyMultipleTimes(name, 'copy');
                }
                this.form = { name, description };
                this.salesTimeType = salesTimeType;
                salesTime = JSON.parse(salesTime);
                this.availableType = salesTime?.availableType || 1;
                this.timeTable = salesTime?.list || [];

                const list1 = channelList.filter((item) => item.isChange);
                this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);

                const list2 = channelList[2].child.filter((item) => item.isChange);
                this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
                this.allowPosOrderOffSaleTime = res.allowPosOrderOffSaleTime;
            });
        },
        //提交
        confirm({ hideModal, showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                showSubmitLoading(true);
                //判断是新建还是编辑
                if (this.editMenuId) {
                    //判断是复制还是编辑
                    if (this.title === this.$t('copyMenu')) {
                        this.createMenu(showSubmitLoading);
                    } else {
                        this.editMenu(showSubmitLoading);
                    }
                } else {
                    this.createMenu(showSubmitLoading);
                }
            });
        },
        //创建菜单
        createMenu(showSubmitLoading) {
            const salesTime = {
                availableType: this.availableType,
                list: this.timeTable
            };
            const params = {
                allowPosOrderOffSaleTime: this.allowPosOrderOffSaleTime,
                menuType: this.menuType,
                assMealMenu: {
                    channelIds: this.channelIds
                },
                ...this.form,
                salesTimeType: this.salesTimeType,
                salesTime: JSON.stringify(salesTime),
                merchantId: this.merchantDetail.merchantId,
                copyAllId: this.editMenuId || null,
                level: 0,
                pid: 0
            };
            menu_creat(params)
                .then(() => {
                    //重置data中的数据
                    this.resetData();
                    this.$message.success();
                    this.$store.dispatch('menuList/getMenuTabList');
                    this.visible = false;
                })
                .catch((error) => {
                    console.log(error.msg);
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //编辑菜单
        editMenu(showSubmitLoading) {
            const salesTime = {
                availableType: this.availableType,
                list: this.timeTable
            };
            const params = {
                id: this.editMenuId,
                allowPosOrderOffSaleTime: this.allowPosOrderOffSaleTime,
                menuType: this.menuType,
                assMealMenu: {
                    channelIds: this.channelIds
                },
                ...this.form,
                salesTimeType: this.salesTimeType,
                salesTime: JSON.stringify(salesTime),
                merchantId: this.merchantDetail.merchantId,
                level: 0,
                pid: 0
            };
            menu_update(params)
                .then((res) => {
                    this.$message.success();
                    this.$store.dispatch('menuList/getMenuTabList');
                    this.$store.dispatch('mealList/getMealList');
                    this.visible = false;
                })
                .catch((error) => {
                    console.log(error.msg);
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //打开选择指定售卖时间
        saleTimeChange(val) {
            if (val !== 2) {
                return;
            }
            //售卖时间为指定时间,时间的数组为空时显示添加时间弹窗
            if (this.timeTable?.length === 0) {
                this.$refs.AddTimeModal.visible = true;
            }
        },
        //展示指定售卖时间
        editTimeFun() {
            this.modalTitle = this.$t('editTime');
            this.$refs.AddTimeModal.visible = true;
        },
        //删除指定售卖时间
        deleteTimeFun() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('delSalseTime'),
                confirmCallback: ({ hideModal }) => {
                    this.salesTimeType = 1;
                    this.timeTable = [];
                    hideModal();
                }
            });
        },
        timeModalCancelFun() {
            if (this.timeTable?.length === 0) {
                this.salesTimeType = 1;
            }
        },
        //取消
        cancel() {
            this.resetData();
            this.visible = false;
        },
        selectedChannelsChange(val, id) {
            //当勾选线上点餐按钮时，线上点餐支持业务默认全选
            if (id === 1 && val.includes(1)) {
                this.selectedWays = this.onlineWays?.map((item) => item.id);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.option-title {
    margin-bottom: 20px;
    font-weight: bold;
}

.order-way {
    padding: 10px 15px;
    background-color: #6a59fc2f;
}

.orderWaySelect {
    ::v-deep .el-tag:nth-of-type(1) .el-tag__close {
        display: none;
    }
}
.color-f6f6f6 {
    background-color: #f6f6f6;
}
</style>
