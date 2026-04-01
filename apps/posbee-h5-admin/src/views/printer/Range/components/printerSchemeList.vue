<template>
    <div class="printer-scheme">
        <div class="printer-title">
            {{ $t('printerScheme') }}
        </div>
        <div class="scheme-item" v-for="item in schemeList" :key="item.id" :class="{ active: currentScheme.id == item.id }" @click="schemeClick(item)">
            <div class="title">{{ item.name }}</div>
            <div>{{ item.deviceType == 2 ? item.device : item.printerIp }}</div>
        </div>
    </div>
</template>
<script>
import { mapState } from 'vuex';
export default {
    computed: {
        ...mapState('printer', ['currentScheme', 'schemeList', 'rangeModalType'])
    },
    data() {
        return {};
    },
    methods: {
        changeScheme(item) {
            this.$store.commit('printer/SET_CURRENT_SCHEME', item);
            // 当前切换的方案的模式跟切换前的模式是一个 就得手动刷一下 因为模式相同外层未检测变动则不会刷
            if (item.rangeMode == this.rangeModalType) {
                this.$emit('refresh');
            }
            this.$store.commit('printer/SET_RANGE_TYPE', item.rangeMode);
        },
        async schemeClick(item) {
            // rangeModalType 0 复杂 1 简单
            if (this.rangeModalType == 1) {
                const data = await this.$store.dispatch('printer/loadSimpleDatas');
                const { groups, meals, modifiers, modifierGroups } = data;
                // 没改动 就让他切方案
                if (groups.length == 0 && meals.length == 0 && modifiers.length == 0 && modifierGroups.length == 0) {
                    this.changeScheme(item);
                } else {
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        title: this.$t('confirmTitle'),
                        content: this.$t('confirmChangePrintScheme'),
                        confirmText: this.$t('printerConfirmText'),
                        cancelText: this.$t('printerCancelText'),
                        confirmCallback: ({ hideModal }) => {
                            hideModal();
                            this.changeScheme(item);
                        }
                    });
                }
            } else {
                const data = await this.$store.dispatch('printer/loadComplexDatas');
                const { groups, meals } = data;
                // 没改动 就让他切方案
                if (groups.length == 0 && meals.length == 0) {
                    this.changeScheme(item);
                } else {
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        title: this.$t('confirmTitle'),
                        content: this.$t('confirmChangePrintScheme'),
                        confirmText: this.$t('printerConfirmText'),
                        cancelText: this.$t('printerCancelText'),
                        confirmCallback: ({ hideModal }) => {
                            hideModal();
                            this.changeScheme(item);
                        }
                    });
                }
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.printer-scheme {
    width: 100%;
    height: calc(100vh - 170px);
    overflow-y: scroll;
    background: #fff;
    border-right: 1px solid #ededed;
    .printer-title {
        height: 50px;
        font-size: 15px;
        color: gray;
        display: flex;
        align-items: center;
        padding-left: 20px;
        border-bottom: 1px solid #ededed;
        position: sticky;
        top: 0;
        background: #fff;
    }
    .scheme-item {
        padding: 10px 0;
        line-height: 25px;
        padding: 10px 20px;
        font-size: 13px;
        min-height: 60px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        cursor: pointer;
        color: gray;
        .title {
            font-size: 15px;
            font-weight: bold;
            color: #333;
        }
    }
    .active {
        background-color: #7367f0;
        color: #fff;
        .title {
            color: #fff !important;
        }
    }
}
</style>
