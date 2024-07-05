<template>
    <div class="pickerWrp">
        <!--开始日期-->
        <b-form-group :label="$t('startDate')" label-for="input-default">
            <flat-pickr v-model="beginDate" :config="dateConfig" :placeholder="$t('startDate')" />
        </b-form-group>
        <!--结束日期-->
        <b-form-group :label="$t('endDate')" label-for="input-default">
            <flat-pickr v-model="endDate" :config="dateConfig" :placeholder="$t('endDate')" />
        </b-form-group>
    </div>
</template>

<script>
import 'flatpickr/dist/flatpickr.css'; //引入他的css样式
import { Mandarin } from 'flatpickr/dist/l10n/zh.js'; //引入普通话语言包

export default {
    data() {
        return {
            beginDate: '',
            endDate: '',
            dateConfig: {
                enableTime: true,
                dateFormat: 'Y-m-d h:i K',
                altInput: true,
                disable: [{ from: '1970-01-01', to: '1970-01-01' }],
                // altInputClass: 'time-picker'
                locale: localStorage.getItem('posbee_lang') === 'zh-hans' ? Mandarin : 'en' //中文
            }
        };
    },
    watch: {
        beginDate() {
            const { beginDate, endDate } = this;
            let dateObj = {
                beginDate: this.dateSamp(beginDate),
                endDate: this.dateSamp(endDate)
            };
            this.$emit('change', dateObj);
        },
        endDate() {
            const { beginDate, endDate } = this;
            let dateObj = {
                beginDate: this.dateSamp(beginDate),
                endDate: this.dateSamp(endDate)
            };
            this.$emit('change', dateObj);
        }
    },
    methods: {
        dateSamp(val) {
            return new Date(String(val).replace(/-/g, '/'));
        },
        clearDate() {
            this.beginDate = '';
            this.endDate = '';
        }
    }
};
</script>

<style lang="scss" scoped>
.pickerWrp {
    width: 100%;
}
</style>
