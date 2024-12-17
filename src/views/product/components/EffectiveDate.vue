<template>
    <Modal v-model="visible" :title="$t('selectEffectiveDate')" size="md" :confirmText="$t('confirmBtn')" @confirm="updateFun" @cancel="visible = false">
        <b-row class="my-40">
            <b-col lg="9" md="10" sm="12" class="mx-auto">
                <div class="mb-20">{{ $t('effectiveDate') }}</div>
                <v-select v-model="effect" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="options" :clearable="false" class="w-200" />
                <flat-pickr v-show="effect.value === 2" v-model="effectDate" class="form-control mt-20 w-200" :placeholder="$t('selectTime')" :config="pickrOption" />
                <div class="mt-20 color999">{{ $t('publishTips') }}</div>
                <div class="d-flex align-item-center mt-20" v-if="$route.name === 'product-store'">
                    <b-form-checkbox v-model="syncOnlineOrderEnable" />
                    <span>{{ $t('publishToOnline') }}</span>
                </div>
            </b-col>
        </b-row>
        <PublishDateNow ref="PublishDate" @comfirmUpdateNow="comfirmUpdateNow" @cancelModal="cancelModal"></PublishDateNow>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
import { publish_updates } from '@/api/modules/product';
import PublishDateNow from './ConfirmEffectiveDateNow.vue';

export default {
    components: {
        PublishDateNow
    },
    data() {
        this.options = [
            { label: this.$t('ASAP'), value: 1 },
            { label: this.$t('customDate'), value: 2 }
        ];
        const today = new TimeZoneDate();
        const threeMonthsLater = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate(), today.getHours(), today.getMinutes(), today.getSeconds());
        this.pickrOption = {
            enableTime: true,
            dateFormat: 'm/d/Y h:i K',
            allowInput: true,
            defaultDate: '',
            minDate: Date.timeZoneNow(),
            //最大时间为当前时间 + 3个月
            maxDate: threeMonthsLater
        };
        return {
            visible: false,
            effect: { label: this.$t('ASAP'), value: 1 },
            effectDate: Date.timeZoneNow(),
            syncOnlineOrderEnable: true
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['publiceTime'])
    },
    watch: {
        visible: {
            handler(newVal) {
                // if (newVal) this.syncOnlineOrderEnable = true
            }
        }
    },
    methods: {
        updateFun({ hideModal, showSubmitLoading }) {
            if (this.effect.value === 1 && this.publiceTime !== '') {
                this.$refs.PublishDate.visible = true;
                return;
            }
            if (this.effect.value === 1 && this.publiceTime === '') {
                this.effectDate = Date.now();
            }
            if (this.effect.value === 2 && !this.effectDate) {
                this.$message.error(this.$t('selectTime'));
                return;
            }
            const params = {
                merchantId: this.merchantDetail.merchantId,
                publishTime: Date.getDateTimeZone(new Date(this.effectDate).getTime()),
                //发布类型 1:立即发布 2:定时发布
                type: this.effect.value
            };
            if (this.$route.name === 'product-store') params.syncOnlineOrderEnable = this.syncOnlineOrderEnable ? 1 : 0; //是否发布至OnlineOrder
            publish_updates(params).then((res) => {
                hideModal();
                showSubmitLoading(false);
                this.$message.success();
                this.$store.dispatch('menuList/getPubilceTime');
            });
        },
        cancelModal() {
            this.$refs.PublishDate.visible = false;
        },
        comfirmUpdateNow() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                publishTime: new Date(Date.now()).getTime(),
                //发布类型 1:立即发布 2:定时发布
                type: 1
            };
            if (this.$route.name === 'product-store') params.syncOnlineOrderEnable = this.syncOnlineOrderEnable ? 1 : 0; //是否发布至OnlineOrder
            publish_updates(params)
                .then((res) => {
                    this.$refs.PublishDate.visible = false;
                    this.visible = false;
                    this.$message.success();
                    this.$store.dispatch('menuList/getPubilceTime');
                })
                .catch((err) => {
                    //
                    this.$message.error(this.$t('publishFailed'));
                });
        }
    }
};
</script>

<style></style>
