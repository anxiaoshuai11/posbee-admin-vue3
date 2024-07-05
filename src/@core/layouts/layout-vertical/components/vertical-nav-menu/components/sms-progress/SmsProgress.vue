<template>
    <div class="sms">
        <div class="sms--title">
            <!--短信用量-->
            <span>Usage of SMS</span>
            <span>{{ parseInt(SmsProgress) }}%</span>
        </div>
        <el-tooltip effect="dark" placement="top">
            <div slot="content">当前短信用量：{{ sendSmsNum || 0 }}</div>
            <b-progress :value="SmsProgress" class="mb-2"></b-progress>
        </el-tooltip>
    </div>
</template>

<script>
import { BProgress } from 'bootstrap-vue';
import { mapState } from 'vuex';
import { Tooltip } from 'element-ui';

/*短信用量Dosage of SMS组件*/
export default {
    components: {
        BProgress,
        [Tooltip.name]: Tooltip
    },
    computed: {
        ...mapState('user', ['sendSmsNum']),
        SmsProgress() {
            return this.sendSmsNum >= 300 ? 100 : this.sendSmsNum / 3;
        }
    },
    mounted() {}
};
</script>

<style lang="scss" scoped>
.sms {
    width: 100%;
    padding: 0 30px;
    box-sizing: border-box;
    &--title {
        display: flex;
        justify-content: space-between;
        margin-bottom: 5px;
    }
}
</style>
