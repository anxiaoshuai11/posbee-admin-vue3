<template>
    <div class="message-info p-32 p-xs-12 pt-xs-32">
        <b-row class="m-0 w-100">
            <b-col lg="12" md="12" sm="12" class="">
                <h4>{{ $t('performReport') }}</h4>
                <div class="msg-box">
                    <div class="d-flex msg-top">
                        <div>
                            <h4>{{ $t('mechantSaleReport') }}</h4>
                            <p>{{ $t('aboutMerchantEfficiency') }}</p>
                        </div>
                        <b-form-checkbox switch v-model="Checked" @change="openModal"></b-form-checkbox>
                    </div>

                    <div class="d-flex msg-bottom">
                        <div class="d-flex tip-left">
                            <p style="flex-shrink: 0" v-if="noticeType">{{ getText }}{{ $t('reminder') }} ·</p>
                            <div class="d-flex email-box">
                                <div class="email" v-for="i in emailList" :key="i">{{ i }}</div>
                                <div v-show="emailList.length == 0" @click="openEmailModal" style="color: #695aff; cursor: pointer">{{ $t('bindEmailEnter') }}</div>
                            </div>
                        </div>
                        <b-button variant="outline-primary" style="flex-shrink: 0" @click="checkedChange">{{ $t('edit') }}</b-button>
                    </div>
                </div>
            </b-col>
        </b-row>
        <EditModal @refresh="getInfo" ref="Modal" :emailList="emailList" :noticeType="noticeType" />
        <EmailModal ref="EmailModal" @bindOk="getInfo" />
        <!-- 确认框 -->
        <Modal v-model="visible" :title="$t('confirmReceiveReport')" size="md" @cancel="visible = false" @confirm="switchFun(0)">
            <div class="mt-12 mb-12">{{ $t('closeReceiveSaleReport') }}</div>
        </Modal>
    </div>
</template>
<script>
import EditModal from './components/Modal.vue';
import EmailModal from '../personal/components/EmailModal.vue';
import { set_sale_message_info, get_sale_message_info } from '@/api/modules/account';
import { mapState } from 'vuex';

export default {
    components: {
        EditModal,
        EmailModal
    },
    data() {
        return {
            Checked: true,
            emailList: [],
            noticeType: '',
            visible: false
        };
    },
    created() {
        this.getInfo();
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        getText() {
            const typeList = this.noticeType?.split(',') ?? [];
            let obj = {
                1: this.$t('everyDay'),
                2: this.$t('everyWeek'),
                3: this.$t('everyMonth')
            };
            let str = '';
            if (typeList.length > 0) {
                typeList?.map((i) => {
                    str = str + `${str ? '/' : ''}` + obj[i];
                });
            }
            return str;
        }
    },
    methods: {
        checkedChange() {
            this.getInfo(() => {
                this.$refs.Modal.visible = true;
            });
        },
        getInfo(callFun) {
            get_sale_message_info({ merchantId: this.merchantDetail.merchantId })
                .then((data) => {
                    if (data?.noticeEmail) {
                        this.emailList = data.noticeEmail.split(',');
                    } else {
                        this.emailList = [];
                    }
                    this.noticeType = data?.noticeType;
                    this.Checked = Boolean(data?.noticeEnable);
                })
                .finally(() => {
                    if (callFun) callFun();
                });
        },
        openModal() {
            if (!this.Checked) {
                this.Checked = true;
                this.visible = true;
            } else {
                this.switchFun(1);
            }
        },
        switchFun(val) {
            set_sale_message_info({
                merchantId: this.merchantDetail.merchantId,
                noticeEnable: val
            }).then((data) => {
                this.getInfo();
                this.visible = false;
            });
        },
        openEmailModal() {
            this.$refs.EmailModal.visible = true;
        }
    }
};
</script>
<style lang="scss">
.message-info {
    background: #fff;
    min-height: 46.42rem;
    .msg-box {
        border: 1px solid #ededed;
        border-radius: 10px;
        padding: 20px;
        margin-top: 20px;
        .msg-top {
            justify-content: space-between;
        }
        .msg-bottom {
            justify-content: space-between;
            align-items: center;
            margin-top: 20px;
            .tip-left {
                color: #000 !important;
                .email-box {
                    width: 100%;
                    gap: 10px;
                    flex-wrap: wrap;
                }
            }
        }
        .email {
            background: #f5f5f5;
            padding: 0 8px;
            height: 25px;
            line-height: 25px;
            border-radius: 5px;
        }
    }
}
</style>
