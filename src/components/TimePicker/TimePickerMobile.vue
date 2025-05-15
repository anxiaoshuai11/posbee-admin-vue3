<template>
    <div class="time-picker-mobile">
        <van-popup v-model="show" position="bottom" @click-overlay="$emit('cancel')">
            <van-datetime-picker
                v-model="currentDate"
                :formatter="formatter"
                @confirm="(val) => $emit('confirm', val)"
                @cancel="$emit('cancel')"
                type="datetime"
                :confirm-button-text="$t('confirmBtn')"
                :cancel-button-text="$t('cancel')"
            />
        </van-popup>
    </div>
</template>
<script>
export default {
    props: {
        show: {
            type: Boolean,
            default: false
        },
        currentDate: {
            type: [String, Date],
            default: new Date()
        }
    },
    methods: {
        formatter(type, val) {
            const lang = localStorage.getItem('posbee_lang');
            if (type === 'year') {
                return lang == 'en' ? `Y: ${val}` : `${val}年`;
            }
            if (type === 'month') {
                return lang == 'en' ? `M: ${val}` : `${val}月`;
            }
            if (type === 'day') {
                return lang == 'en' ? `D: ${val}` : `${val}日`;
            }
            if (type === 'hour') {
                if (val == 0) {
                    val = 'AM 12';
                } else if (val == 12) {
                    val = 'PM ' + val;
                } else if (val > 12) {
                    val = 'PM ' + (val - 12 < 10 ? '0' : '') + (val - 12);
                } else {
                    val = 'AM ' + val;
                }
                return val;
            }
            return val;
        }
    }
};
</script>
<style lang="scss"></style>
