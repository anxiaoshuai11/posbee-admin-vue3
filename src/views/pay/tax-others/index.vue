<template>
    <div>
        <!--信用卡手续费-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('displayNamePopover')"></LineTitle>
            <validation-observer #default="{ invalid }" ref="nameObserver">
                <div class="d-sm-flex align-items-center mb-20 mt-40 flex-wrap">
                    <div class="d-flex align-items-center">
                        <div class="color333">{{ $t('displayName') }}</div>
                        <div id="displayName-popover" class="popover-icon ml-8"></div>
                    </div>
                    <div class="d-flex align-items-center mt-xs-12 ml-16 ml-xs-0">
                        <validation-provider #default="{ errors }" name="name" rules="required|max:50">
                            <b-input-group class="input-group-merge mr-16 ">
                                <b-form-input type="text" v-model="name" placeholder="Other Free" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                </div>
                <b-button class="w-94 mt-xs-12" :disabled="invalid" variant="primary" @click="taxNameSave">{{ $t('save')
                }}</b-button>
            </validation-observer>
        </div>
        <!-- 税 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('tax')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="taxEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('tax', val)">
                            </b-form-checkbox>
                        </div>
                        <div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M22.3051 10.0498C22.3004 10.0076 22.2957 9.97246 22.2887 9.95137V9.93262L22.2793 9.88105C22.1129 9.07012 21.5762 8.54746 20.9082 8.54746H20.798C19.659 8.54746 18.7355 7.61934 18.7355 6.48496C18.7355 6.22246 18.8574 5.8498 18.909 5.71855C19.2324 4.96387 18.8879 4.10371 18.0887 3.66543L15.5738 2.24277L15.527 2.22637C15.3395 2.16543 15.1215 2.09277 14.8777 2.09277C14.423 2.09277 13.9121 2.30371 13.5957 2.62012C13.1996 3.01152 12.3957 3.59512 11.9176 3.59512C11.4418 3.59512 10.6355 3.01387 10.2395 2.62012C9.90195 2.2873 9.43555 2.09277 8.95742 2.09277C8.70664 2.09277 8.4957 2.16309 8.3082 2.22637L8.26602 2.24277L5.6293 3.67012L5.61289 3.67949C4.97305 4.08027 4.71289 4.99902 5.03867 5.72793L5.04336 5.7373L5.04805 5.74668C5.09961 5.86152 5.25898 6.25059 5.25898 6.59043C5.25898 7.72949 4.33086 8.65293 3.19648 8.65293H3.08633C2.38789 8.65293 1.86523 9.16855 1.71523 9.9959L1.70586 10.0428V10.0592C1.70586 10.0826 1.69648 10.1154 1.68945 10.1576C1.63086 10.5115 1.49023 11.3459 1.49023 12.0279C1.49023 12.71 1.62852 13.5443 1.68945 13.8982C1.69414 13.9404 1.69883 13.9756 1.70586 13.9967V14.0154L1.71523 14.067C1.88164 14.8779 2.41836 15.4006 3.08633 15.4006H3.14258C4.28164 15.4006 5.20508 16.3287 5.20508 17.4631C5.20508 17.7256 5.0832 18.0982 5.03164 18.2295C4.71992 18.9396 5.01523 19.8514 5.7043 20.3107L5.72305 20.3201L8.20742 21.7029L8.2543 21.7193C8.4418 21.7803 8.65508 21.8529 8.89883 21.8529C9.41914 21.8529 9.88789 21.6537 10.1809 21.3256C10.209 21.3045 10.2371 21.2764 10.2699 21.2482C10.5699 20.9857 11.3762 20.292 11.9082 20.292C12.3043 20.292 12.9676 20.7068 13.6355 21.3748C13.973 21.7076 14.4395 21.9021 14.9176 21.9021C15.241 21.9021 15.4801 21.8131 15.752 21.6795L15.7613 21.6748L18.309 20.2662L18.3184 20.2568C18.9582 19.8561 19.2184 18.9373 18.8926 18.2084L18.8879 18.199L18.8832 18.1896C18.8785 18.1873 18.6793 17.7725 18.7168 17.3998L18.7215 17.3764V17.3529C18.7215 16.2139 19.6496 15.2904 20.784 15.2904H20.9012C21.5996 15.2904 22.1223 14.7748 22.2723 13.9475L22.2816 13.9006V13.8842C22.2863 13.8654 22.291 13.8373 22.298 13.7998C22.359 13.4553 22.4996 12.6514 22.4996 11.9154C22.5043 11.2357 22.366 10.4037 22.3051 10.0498ZM11.9926 15.2623C10.1902 15.2623 8.73008 13.8021 8.73008 11.9998C8.73008 10.1975 10.1902 8.7373 11.9926 8.7373C13.7949 8.7373 15.2551 10.1975 15.2551 11.9998C15.2551 13.8021 13.7949 15.2623 11.9926 15.2623Z"
                                    fill="#695AFF" />
                            </svg>
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem;" @click="taxEditBtn">{{
                                $t('editTax')
                            }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table outlined striped hover class="mt-16 ws-noWrp" :items="taxTable" :fields="tableColumns">
                        <template #cell(taxRate)="data">
                            <div v-if="actionPopup.taxType === 1">{{ parseFloat((data.item.taxRate * 100).toFixed(10)) }}%
                            </div>
                            <div v-if="actionPopup.taxType === 2">
                                {{ $t('dine') }} {{ parseFloat((data.item.dineInRate * 100).toFixed(10)) }} %,
                                {{ $t('pickupAndCar') }}{{ parseFloat((data.item.pickupRate * 100).toFixed(10)) }} %,
                                {{ $t('delivery') }}{{ parseFloat((data.item.deliveryRate * 100).toFixed(10)) }} %
                            </div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <!-- 小费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('tip')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="tipEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('tip', val)">
                            </b-form-checkbox>
                        </div>
                        <div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M22.3051 10.0498C22.3004 10.0076 22.2957 9.97246 22.2887 9.95137V9.93262L22.2793 9.88105C22.1129 9.07012 21.5762 8.54746 20.9082 8.54746H20.798C19.659 8.54746 18.7355 7.61934 18.7355 6.48496C18.7355 6.22246 18.8574 5.8498 18.909 5.71855C19.2324 4.96387 18.8879 4.10371 18.0887 3.66543L15.5738 2.24277L15.527 2.22637C15.3395 2.16543 15.1215 2.09277 14.8777 2.09277C14.423 2.09277 13.9121 2.30371 13.5957 2.62012C13.1996 3.01152 12.3957 3.59512 11.9176 3.59512C11.4418 3.59512 10.6355 3.01387 10.2395 2.62012C9.90195 2.2873 9.43555 2.09277 8.95742 2.09277C8.70664 2.09277 8.4957 2.16309 8.3082 2.22637L8.26602 2.24277L5.6293 3.67012L5.61289 3.67949C4.97305 4.08027 4.71289 4.99902 5.03867 5.72793L5.04336 5.7373L5.04805 5.74668C5.09961 5.86152 5.25898 6.25059 5.25898 6.59043C5.25898 7.72949 4.33086 8.65293 3.19648 8.65293H3.08633C2.38789 8.65293 1.86523 9.16855 1.71523 9.9959L1.70586 10.0428V10.0592C1.70586 10.0826 1.69648 10.1154 1.68945 10.1576C1.63086 10.5115 1.49023 11.3459 1.49023 12.0279C1.49023 12.71 1.62852 13.5443 1.68945 13.8982C1.69414 13.9404 1.69883 13.9756 1.70586 13.9967V14.0154L1.71523 14.067C1.88164 14.8779 2.41836 15.4006 3.08633 15.4006H3.14258C4.28164 15.4006 5.20508 16.3287 5.20508 17.4631C5.20508 17.7256 5.0832 18.0982 5.03164 18.2295C4.71992 18.9396 5.01523 19.8514 5.7043 20.3107L5.72305 20.3201L8.20742 21.7029L8.2543 21.7193C8.4418 21.7803 8.65508 21.8529 8.89883 21.8529C9.41914 21.8529 9.88789 21.6537 10.1809 21.3256C10.209 21.3045 10.2371 21.2764 10.2699 21.2482C10.5699 20.9857 11.3762 20.292 11.9082 20.292C12.3043 20.292 12.9676 20.7068 13.6355 21.3748C13.973 21.7076 14.4395 21.9021 14.9176 21.9021C15.241 21.9021 15.4801 21.8131 15.752 21.6795L15.7613 21.6748L18.309 20.2662L18.3184 20.2568C18.9582 19.8561 19.2184 18.9373 18.8926 18.2084L18.8879 18.199L18.8832 18.1896C18.8785 18.1873 18.6793 17.7725 18.7168 17.3998L18.7215 17.3764V17.3529C18.7215 16.2139 19.6496 15.2904 20.784 15.2904H20.9012C21.5996 15.2904 22.1223 14.7748 22.2723 13.9475L22.2816 13.9006V13.8842C22.2863 13.8654 22.291 13.8373 22.298 13.7998C22.359 13.4553 22.4996 12.6514 22.4996 11.9154C22.5043 11.2357 22.366 10.4037 22.3051 10.0498ZM11.9926 15.2623C10.1902 15.2623 8.73008 13.8021 8.73008 11.9998C8.73008 10.1975 10.1902 8.7373 11.9926 8.7373C13.7949 8.7373 15.2551 10.1975 15.2551 11.9998C15.2551 13.8021 13.7949 15.2623 11.9926 15.2623Z"
                                    fill="#695AFF" />
                            </svg>
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem;" @click="toTipModal">{{
                                $t('editTip')
                            }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="w-100 mt-2" fixed bordered :items="tipTable" responsive="lg" :fields="tipTableColumns">
                        <template #head(dineInRate)><div class="text-center">{{ $t('dine') }}</div></template>
                        <template #head(pickupRate)><div class="text-center">{{ $t('pickupAndCar') }}</div></template>
                        <template #head(deliveryRate)><div class="text-center">{{ $t('delivery') }}</div></template>
                        <template #cell(options)="{ item, index }">
                            <div v-if="index === 3 || index === 4">{{ item.options }}</div>
                            <div v-else>{{ item.options }}%</div>
                        </template>
                        <template #cell(dineInRate)="{ item }">
                            <div v-if="item.dineInTip" class="text-center"><img src="../../../assets/image/svg/yes.svg"></div>
                            <div v-else class="text-center">—</div>
                        </template>
                        <template #cell(pickupRate)="{ item }">
                            <div v-if="item.pickupTip" class="text-center"><img src="../../../assets/image/svg/yes.svg" alt=""></div>
                            <div v-else class="text-center">—</div>
                        </template>
                        <template #cell(deliveryRate)="{ item }">
                            <div v-if="item.deliveryTip" class="text-center"><img src="../../../assets/image/svg/yes.svg" alt=""></div>
                            <div v-else class="text-center">—</div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <!-- 打包费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('package')"></LineTitle>
                            <b-form-checkbox  class="ml-2" v-model="packFeeEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('pack', val)">
                            </b-form-checkbox>
                        </div>
                        <div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M22.3051 10.0498C22.3004 10.0076 22.2957 9.97246 22.2887 9.95137V9.93262L22.2793 9.88105C22.1129 9.07012 21.5762 8.54746 20.9082 8.54746H20.798C19.659 8.54746 18.7355 7.61934 18.7355 6.48496C18.7355 6.22246 18.8574 5.8498 18.909 5.71855C19.2324 4.96387 18.8879 4.10371 18.0887 3.66543L15.5738 2.24277L15.527 2.22637C15.3395 2.16543 15.1215 2.09277 14.8777 2.09277C14.423 2.09277 13.9121 2.30371 13.5957 2.62012C13.1996 3.01152 12.3957 3.59512 11.9176 3.59512C11.4418 3.59512 10.6355 3.01387 10.2395 2.62012C9.90195 2.2873 9.43555 2.09277 8.95742 2.09277C8.70664 2.09277 8.4957 2.16309 8.3082 2.22637L8.26602 2.24277L5.6293 3.67012L5.61289 3.67949C4.97305 4.08027 4.71289 4.99902 5.03867 5.72793L5.04336 5.7373L5.04805 5.74668C5.09961 5.86152 5.25898 6.25059 5.25898 6.59043C5.25898 7.72949 4.33086 8.65293 3.19648 8.65293H3.08633C2.38789 8.65293 1.86523 9.16855 1.71523 9.9959L1.70586 10.0428V10.0592C1.70586 10.0826 1.69648 10.1154 1.68945 10.1576C1.63086 10.5115 1.49023 11.3459 1.49023 12.0279C1.49023 12.71 1.62852 13.5443 1.68945 13.8982C1.69414 13.9404 1.69883 13.9756 1.70586 13.9967V14.0154L1.71523 14.067C1.88164 14.8779 2.41836 15.4006 3.08633 15.4006H3.14258C4.28164 15.4006 5.20508 16.3287 5.20508 17.4631C5.20508 17.7256 5.0832 18.0982 5.03164 18.2295C4.71992 18.9396 5.01523 19.8514 5.7043 20.3107L5.72305 20.3201L8.20742 21.7029L8.2543 21.7193C8.4418 21.7803 8.65508 21.8529 8.89883 21.8529C9.41914 21.8529 9.88789 21.6537 10.1809 21.3256C10.209 21.3045 10.2371 21.2764 10.2699 21.2482C10.5699 20.9857 11.3762 20.292 11.9082 20.292C12.3043 20.292 12.9676 20.7068 13.6355 21.3748C13.973 21.7076 14.4395 21.9021 14.9176 21.9021C15.241 21.9021 15.4801 21.8131 15.752 21.6795L15.7613 21.6748L18.309 20.2662L18.3184 20.2568C18.9582 19.8561 19.2184 18.9373 18.8926 18.2084L18.8879 18.199L18.8832 18.1896C18.8785 18.1873 18.6793 17.7725 18.7168 17.3998L18.7215 17.3764V17.3529C18.7215 16.2139 19.6496 15.2904 20.784 15.2904H20.9012C21.5996 15.2904 22.1223 14.7748 22.2723 13.9475L22.2816 13.9006V13.8842C22.2863 13.8654 22.291 13.8373 22.298 13.7998C22.359 13.4553 22.4996 12.6514 22.4996 11.9154C22.5043 11.2357 22.366 10.4037 22.3051 10.0498ZM11.9926 15.2623C10.1902 15.2623 8.73008 13.8021 8.73008 11.9998C8.73008 10.1975 10.1902 8.7373 11.9926 8.7373C13.7949 8.7373 15.2551 10.1975 15.2551 11.9998C15.2551 13.8021 13.7949 15.2623 11.9926 15.2623Z"
                                    fill="#695AFF" />
                            </svg>
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem;" @click="toEditPacking">{{
                                $t('editPackage')
                            }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="border-e6e6e6 w-100 mt-2" :items="packTable" responsive="lg" :fields="packTableColumns"
                        show-empty primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <!-- <template #head(packFeeEnable)>
                            <div class="d-flex align-items-center">
                                <div>{{ $t('status') }}</div>
                                <div id="pack-popover" class="popover-icon ml-8"></div>
                            </div>
                        </template> -->
                        <template #cell(type)="{ item }">
                            {{ item.type === 1 ? $t('fixedPrice') : $t('pricePercent') }}
                        </template>
                        <template #cell(packfee)="{ item }">
                            {{ item.packfee }}
                        </template>
                        <template #cell(packFeeType)="{ item }">
                            {{ packFeeStatus[item.packFeeType] }}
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
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkPswSuccessFun" @onError="checkPswErrorFun"></PswAuthModal>
        <!-- 编辑税 -->
        <!-- <TaxPopup ref="taxPopup" :taxType.sync="taxType" :verifyCode="verifyCode" ></TaxPopup> -->
        <TaxPopup></TaxPopup>
        <!-- 编辑小费 -->
        <TipModal ref="tipModal" @confirm="tipModalConfirm"></TipModal>
        <!-- 编辑打包费 -->
        <PackingModal ref="packFee" @confirm="savePackfeeBtn" :formData.sync="packageData"></PackingModal>
        <PswExpiredModal ref="PswExpiredModal"></PswExpiredModal>
    </div>
</template>
<script>
import {
    payment_transaction_name,
    account_pwd_ver,
    payment_setting_get,
    payment_packfee,
    payment_tip
} from '@/api/modules/pay'
import { mapState, mapActions } from 'vuex'
import md5 from 'js-md5'
import TaxPopup from "./components/TaxPopup.vue"
import TipModal from "./components/TipModal.vue"
import PackingModal from "./components/PackingModal.vue"
export default {
    components: {
        TaxPopup,
        TipModal,
        PackingModal
    },
    data() {
        this.tableColumns = [
            { key: 'taxName', label: this.$t('taxName') },
            { key: 'taxRate', label: this.$t('taxRate') },
            { key: 'actions', label: '' }
        ]
        this.tipTableColumns = [
            { key: 'options', label: this.$t('tipOP') },
            { key: 'dineInRate', label: this.$t('dine') },
            { key: 'pickupRate', label: this.$t('pickupAndCar') },
            { key: 'deliveryRate', label: this.$t('delivery') }
        ]
        this.packTableColumns = [
            { key: 'type', label: this.$t('packageType') },
            { key: 'packfee', label: this.$t('package') },
            { key: 'packFeeType', label: this.$t('caluWay') }
        ]
        return {
            packageData: null,
            taxType: 1,
            // // 密码验证成功后返回的code
            // verifyCode: '',
            password: '',
            //税名称
            name: 'Other Fee',
            taxTable: [],
            tipTable: [{ id: 1, options: '' }],
            packTable: [{ id: 1, type: '', packfee: "", packFeeType: "" }],
            packFeeEnable: true,
            tipEnable: true,
            taxEnable: true,
            packFeeStatus: [' ', '-', this.$t('beforeDiscount'), this.$t('afterDiscount')],
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        ...mapState('pay', ['list']),
        ...mapState('taxList', ['actionPopup']),
    },
    watch: {
        list(newVal) {
            this.getSetting(newVal)
        }
    },
    mounted() {
        this.getList({ merchantId: this.userInfo.merchantId })
        this.$bus.$on('getList', params => {
            this.getList({ merchantId: this.userInfo.merchantId })
        })
    },
    beforeDestroy() {
        this.$bus.$off('getList')
    },
    methods: {
        ...mapActions('pay', ['getList']),
        toTipModal() {
            this.$refs.tipModal.visible = true
            this.$refs.tipModal.getSetting()
        },
        //获取页面数据
        getSetting(newVal) {
            let { packFeeVO, taxVO, tipVO, transactionFeeName } = newVal ? newVal : this.list
            this.name = transactionFeeName

            // if (taxVO?.taxType === 1) {
            //     this.taxTable = taxVO.taxListMap[1].map(item => {
            //         item.taxRate = parseFloat((item.taxRate * 100).toFixed(10))
            //         return item
            //     })
            // } else {
            //     this.taxTable = taxVO?.taxListMap[2].map(item => {
            //         item.dineInRate = parseFloat((item.dineInRate * 100).toFixed(10))
            //         item.pickupRate = parseFloat((item.pickupRate * 100).toFixed(10))
            //         item.deliveryRate = parseFloat((item.deliveryRate * 100).toFixed(10))
            //         return item
            //     })
            // }
            this.taxTable = taxVO?.taxListMap[taxVO.taxType]
            this.taxType = taxVO.taxType
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                taxType: taxVO.taxType
            })

            if (tipVO) {
                // let objK = Object.keys(JSON.parse(tipVO.deliveryOption)).toString().split(',')

                // objK = objK.map(el => {
                //     el = el.split('_')[0]

                //     if (el == 'noTip') {
                //         el = this.$t('noTip')
                //     } else if (el == 'diyTip') {
                //         el = this.$t('diyTip')
                //     }
                //     el === '' ? el = el : isNaN(el) ? el = el : el = el + '%'
                //     return el
                // })
                // this.tipTable[0].options = objK.filter(el => el !== '').join(',')
                this.tipEnable = tipVO.tipEnable === 1

                console.log('===11', tipVO);

                let arr1 = [], arr2 = [], arr3 = []
                let a = JSON.parse(tipVO.dineInOption)
                let b = JSON.parse(tipVO.pickupOption)
                let c = JSON.parse(tipVO.deliveryOption)
                for (const key in a) {
                    let obj = {
                        options: key,
                        dineInTip: a[key]
                    }

                    arr1.push(obj)
                }
                for (const key in b) {
                    let obj = {
                        options: key,
                        pickupTip: b[key]
                    }
                    arr2.push(obj)
                }
                for (const key in c) {
                    let obj = {
                        options: key,
                        deliveryTip: c[key]
                    }
                    arr3.push(obj)
                }
                let aa = arr1.concat(arr2, arr3)
                let temp = aa.map((item, index, aa) => {
                    const i = aa.find(_item => item.options === _item.options)
                    if (i !== item) {
                        let vv = Object.assign(i, item)
                        return undefined
                    } else {
                        let cc = Object.assign(i, item)
                        return cc
                    }
                }).filter(item => item !== undefined)
                this.tipTable = temp.map(el => {
                    el.options = el.options.split('_')[0]
                    if (el.options.includes('noTip')) {
                        el.options = this.$t('noTip')
                    } else if (el.options.includes('diyTip')) {
                        el.options = this.$t('diyTip')
                    }
                    return el
                })
            }

            this.packageData = packFeeVO
            this.packFeeEnable = packFeeVO.packFeeEnable === 1
            this.packTable[0].type = packFeeVO.packFeeType
            this.packTable[0].packFeeType = packFeeVO.packFeeType

            this.packTable[0].packfee = packFeeVO.packFeeType === 1 ? '$' + parseFloat((packFeeVO.packFeeCents / 100).toFixed(10)) : parseFloat((packFeeVO.packFeePercent * 100).toFixed(10)) + '%'

        },
        // 税名称 - 保存
        taxNameSave() {
            let data = {
                merchantId: this.userInfo.merchantId,
                name: this.name
            }
            payment_transaction_name(data).then(res => {
                this.$message.success()
            })
        },
        taxEditBtn() {
            this.$refs.PswAuthModal.visible = true
        },
        //编辑税 - 密码验证
        checkPswSuccessFun(res) {
            if (this.merchantDetail.state === 'OH') {
                this.$store.commit('taxList/SET_ACTION_POPUP', {
                    taxType: '2'
                })
                this.taxType = '2'
            }
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                visible: true,
                verifyCode: res,
                taxType: this.taxType
            })
        },
        checkPswErrorFun(error) {
            if (error.code == 401) {
                this.$refs.PswExpiredModal.visible = true
                this.$refs.PswAuthModal.visible = false
            }
        },
        waitSwitchChange(type, val) {
            if (type === 'tip') {
                let data = {
                    tipEnable: val ? 1 : 0,
                    merchantId: this.userInfo.merchantId
                }
                payment_tip(data).then(res => {
                    this.$message.success()
                }).catch(err => {
                    this.tipEnable = !val
                })
            } else if (type === 'pack') {
                let data = {
                    merchantId: this.userInfo.merchantId,
                    packFeeEnable: val ? 1 : 0,
                }
                payment_packfee(data).then(res => {
                    this.$message.success()
                }).catch(err => {
                    this.packFeeEnable = !val
                })
            }
        },
        //小费
        tipModalConfirm({ hideModal, showSubmitLoading }, val) {
            let data = {
                ...val,
                tipEnable: this.tipEnable ? 1 : 0,
                merchantId: this.userInfo.merchantId
            }
            showSubmitLoading(true)
            payment_tip(data).then(res => {
                this.$message.success()
                this.getList({ merchantId: this.userInfo.merchantId })
                showSubmitLoading(false)
                hideModal()
            })
        },
        //打包费modal
        toEditPacking() {
            this.$refs.packFee.visible = true
        },
        savePackfeeBtn({ hideModal, showSubmitLoading }, val) {
            let obj = {
                type: val.type,
                merchantId: this.userInfo.merchantId,
                packFeeEnable: this.packFeeEnable ? 1 : 0
            }
            let data;
            if (val.type === 1) {
                data = {
                    ...obj,
                    packFeeCents: val.packFeeCents,
                }
            } else {
                data = {
                    ...obj,
                    packFeePercent: val.packFeePercent
                }
            }

            showSubmitLoading(true)
            payment_packfee(data).then(res => {
                this.$message.success()
                hideModal()
                showSubmitLoading(false)
                this.getList({ merchantId: this.userInfo.merchantId })
            })
        },

    }

}


</script>

<style lang="scss" scoped>
::v-deep label {
    font-size: 1.2rem;
    font-weight: 700;
}

.text-center {
    text-align: center;
}</style>
