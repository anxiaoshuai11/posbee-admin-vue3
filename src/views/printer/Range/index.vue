<template>
    <div class="print-range">
        <div class="d-flex align-items-center mb-20">
            <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style="cursor: pointer"
                @click="
                    () => {
                        this.$router.go(-1);
                    }
                "
            >
                <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h2
                class="title mr-20"
                style="cursor: pointer"
                @click="
                    () => {
                        this.$router.go(-1);
                    }
                "
            >
                {{ $t('printRange') }}
            </h2>
        </div>
        <div class="range-content" v-loading="loading">
            <!-- 左侧打印方案 -->
            <printerSchemeList class="left-content" @refresh="refreshList" />
            <!-- 复杂模式 -->
            <complexRange ref="complexRange" class="right-content" @load="setLoading" v-if="rangeModalType == 0" />
            <!-- 简单模式 -->
            <easyRange ref="easyRange" @load="setLoading" class="right-content" v-else />
        </div>
    </div>
</template>

<script>
import complexRange from './components/complexRange.vue';
import easyRange from './components/easyRange.vue';
import printerSchemeList from './components/printerSchemeList.vue';
import { mapState } from 'vuex';
export default {
    computed: {
        ...mapState('printer', ['rangeModalType', 'currentScheme'])
    },
    components: {
        complexRange,
        easyRange,
        printerSchemeList
    },
    watch: {
        // 模式改变需要刷
        rangeModalType(newVal) {
            this.$nextTick(() => {
                if (!this.start) {
                    this.refreshList();
                }
            });
        }
    },
    created() {
        // 初始化获取方案列表
        this.start = true;
        this.$store.dispatch('printer/getPrinterSchemeList', true).then(() => {
            this.refreshList();
        });
    },
    async beforeDestroy() {
        await this.$store.dispatch('printer/clearAllDatas');
    },
    methods: {
        async refreshList() {
            if (this.rangeModalType == 0) {
                await this.$refs.complexRange.reset();
            } else {
                await this.$refs.easyRange.reset();
            }
            this.start = false;
        },
        setLoading(val) {
            if (this.loading == val) {
                return;
            }
            this.loading = val;
        }
    },
    data() {
        return {
            start: false,
            loading: false
        };
    }
};
</script>
<style lang="scss" scoped>
.print-range {
    .range-content {
        display: flex;
        .left-content {
            width: 200px;
            flex-shrink: 0;
        }
        .right-content {
            width: calc(100% - 200px);
        }
    }
}
</style>
