<template>
    <div>
        <!--信用卡手续费-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('displayNamePopover')"></LineTitle>
            <div class="d-sm-flex align-items-center mb-20 mt-40 flex-wrap">
                <div class="d-flex align-items-center">
                    <div class="color333">{{ $t('displayName') }}</div>
                    <div id="displayName-popover" class="popover-icon ml-8"></div>
                </div>
                <div class="d-flex align-items-center mt-xs-12 ml-16 ml-xs-0">
                    <!--分钟-->
                    <b-input-group class="input-group-merge mr-16 ">
                        <!--时长-->
                        <b-form-input type="number" v-model="noReplyFrom.num" placeholder="Other Free" />
                    </b-input-group>
                </div>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-xs-12" variant="primary" @click="noReplySave">{{ $t('save') }}</b-button>
        </div>
        <!-- 税 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <LineTitle :title="$t('tax')"></LineTitle>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table-simple class="w-100 mb-0 border-e6e6e6 mt-16" responsive="lg" show-empty primary-key="id"
                        :empty-text="$t('tableNoData')">
                        <b-thead>
                            <b-tr>
                                <b-th>名称</b-th>
                                <b-th>税率</b-th>
                                <b-th>操作</b-th>
                            </b-tr>
                        </b-thead>
                        <b-tbody>
                            <b-tr v-for="(item, index) in timeTable" :key="index">
                                <b-td>{{ item.name }}</b-td>
                                <b-td>{{ item.tax }}</b-td>
                                <b-th rowspan="999" v-if="index === 0">
                                    <b-button variant="flat-primary" class="p-0 mr-20" @click="visible = true">{{ $t('edit')
                                    }}</b-button>
                                </b-th>
                            </b-tr>
                        </b-tbody>
                    </b-table-simple>
                </b-col>
            </b-row>
        </div>
        <!-- 小费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <LineTitle :title="$t('tip')"></LineTitle>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="border-e6e6e6 w-100 mt-2" :items="tipTable" responsive="lg" :fields="tipTableColumns"
                        show-empty primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #head(status)>
                            <div class="d-flex align-items-center">
                                <div>{{ $t('status') }}</div>
                                <div id="tip-popover" class="popover-icon ml-8"></div>
                            </div>
                        </template>
                        <template #cell(status)="{ item, index }">
                            <b-form-checkbox v-model="item.status" name="check-button" switch inline
                                @change="waitSwitchChange">
                            </b-form-checkbox>
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <b-button variant="flat-primary" class="p-0 mr-20" @click="toEditPage">{{ $t('edit')
                            }}</b-button>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <!-- 打包费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <LineTitle :title="$t('packingFee')"></LineTitle>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="border-e6e6e6 w-100 mt-2" :items="packTable" responsive="lg" :fields="packTableColumns"
                        show-empty primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #head(status)>
                            <div class="d-flex align-items-center">
                                <div>{{ $t('status') }}</div>
                                <div id="pack-popover" class="popover-icon ml-8"></div>
                            </div>
                        </template>
                        <template #cell(status)="{ item, index }">
                            <b-form-checkbox v-model="item.status" name="check-button" switch inline
                                @change="waitSwitchChange">
                            </b-form-checkbox>
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <b-button variant="flat-primary" class="p-0 mr-20" @click="toEditPacking">{{ $t('edit')
                            }}</b-button>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>


        <b-popover target="displayName-popover" triggers="hover" placement="top">
            <!--信用卡手续费-->
            <span>{{ $t('displayNamePopover') }}</span>
        </b-popover>
        <b-popover target="tip-popover" triggers="hover" placement="top">
            <!--关闭后，结算时确认订单界面将不会出现小费-->
            <span>{{ $t('tipPopover') }}</span>
        </b-popover>
        <b-popover target="pack-popover" triggers="hover" placement="top">
            <!--关闭后，结算时确认订单界面将不会出现打包费-->
            <span>{{ $t('packPopover') }}</span>
        </b-popover>
        <!-- 密码验证 -->
        <Modal v-model="visible" modalType="onlyOK" @cancel="visible = false" title="密码验证" size="md" confirmText="验证" @confirm="confirm">
            <b-row class="mb-20 mt-20 px-40">
                <b-col cols="12" md="10" lg="10">
                    <b-form @submit.stop.prevent>
                        <label for="text-password">请输入您的密码进行验证</label>
                        <b-form-input type="password" id="text-password" class="mb-1 mt-1"
                            placeholder="请输入您的密码"></b-form-input>

                        <small class="color695AFF">忘记密码</small>
                    </b-form>
                </b-col>
            </b-row>
        </Modal>

        <!-- 编辑税 -->
        <TaxPopup ref="taxPopup"></TaxPopup>
        <!-- 编辑小费 -->
        <TipModal :tipModal="tipModal" @confirm="tipModalConfirm"></TipModal>
        <!-- 编辑打包费 -->
        <PackingModal :packingModal="packingModal"></PackingModal>
    </div>
</template>
<script>
import TaxPopup from "./components/taxPopup.vue"
import TipModal from "./components/tipModal.vue"
import PackingModal from "./components/packingModal.vue"
export default {
    components: {
        TaxPopup,
        TipModal,
        PackingModal
    },
    data() {
        this.tableColumns = [
            { key: 'name', label: '名称' },
            { key: 'tax', label: '税率' },
            { key: 'actions', label: '操作' },
        ]
        this.tipTableColumns = [
            { key: 'options', label: '小费选项' },
            { key: 'status', label: '状态' },
            { key: 'actions', label: '操作' },
        ]
        this.packTableColumns = [
            { key: 'options', label: '打包费类型' },
            { key: 'packfee', label: '打包费' },
            { key: 'way', label: '计算方式' },
            { key: 'status', label: '状态' },
            { key: 'actions', label: '操作' },
        ]
    
        return {
            visible: false,
            tipModal: false,
            packingModal:false,
            noReplyFrom: {
                num: ''
            },
            timeTable: [
                { id: 1, name: '税1', tax: "9.0%" },
                { id: 2, name: '税2', tax: "8.0%" },
            ],
            tipTable: [
                { id: 1, options: '15%, 30%, 33%, 无小费， 自定义', tax: "9.0%" },
            ],
            packTable: [
                { id: 1, options: '固定金额', packfee: "$1.00", way: "-", status: "true" },
            ]
        };
    },
    mounted(){
        
    },
    methods: {
        toEditPage() { this.tipModal = true},
        waitSwitchChange() { },
        noReplySave() { },
        //税popup
        confirm() {
            this.visible = false;
            this.$refs.taxPopup.visible = true
        },
        tipModalConfirm(){
            this.tipModal = false
        },
        //打包费modal
        toEditPacking(){
            this.packingModal = true
        }
    }
}



</script>

<style lang="scss" scoped>
::v-deep label {
    font-size: 1.2rem;
    font-weight: 700;
}
</style>