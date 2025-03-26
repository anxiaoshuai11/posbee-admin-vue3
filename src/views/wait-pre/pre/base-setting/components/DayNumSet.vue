<template>
    <!--预约时间限制-->
    <div class="default-card mt-12 p-40 p-xs-28">
        <div class="d-flex align-items-center flex-wrap mt-2">
            <!--允许提前预约的天数-->
            <div class="color333 mb-xs-12">{{ $t('advanceBooking') }}</div>
            <b-input-group class="tableNum-input ml-16 mr-16">
                <b-form-input type="number" v-model="availableDay" :placeholder="$t('dayNum')" min="1" max="999" @input="validateInput" />
            </b-input-group>
            <div class="color333 mr-1 mb-xs-12">{{ $t('daysBooking') }}</div>
        </div>
        <!--保存-->
        <b-button class="w-94 mt-4" variant="primary" @click="limitSave">{{ $t('save') }}</b-button>
    </div>
</template>

<script>
import { set_online_available_limit } from '@/api/modules/pre';
import { mapState } from 'vuex';
export default {
    props: {
        baseSetting: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            availableDay: 7
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        baseSetting(newVal) {
            this.availableDay = newVal.advanceReservationNum;
        }
    },
    methods: {
        limitSave() {
            if (this.$permissionIntercept(this.$route.name)) return;
            if (!String(this.availableDay).trim()) {
                return;
            }
            set_online_available_limit({
                availableDay: this.availableDay,
                merchantId: this.merchantDetail.merchantId
            }).then(() => {
                this.$message.success();
            });
        },
        validateInput() {
            // 确保输入是正整数且最多三位数字
            this.$nextTick(() => {
                this.availableDay = Math.max(1, Math.min(999, Math.round(this.availableDay)));
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.tableNum-input {
    width: 40px;
    .form-control {
        text-align: center;
        padding: 0 !important;
    }
}
</style>
