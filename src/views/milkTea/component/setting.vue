<template>
    <div class="milk-tea" v-loading="loading">
        <div
            class="d-flex align-items-center"
            @click="
                () => {
                    this.$router.go(-1);
                }
            "
        >
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h2 class="title mr-20">{{ $t('smartBubbleTeaMachine') }}</h2>
        </div>
        <div class="default-card mt-1">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" :disabled="disabledArray"></Tab>
        </div>

        <BaseSetting v-show="activeIndex === 0" :defaultValue="data" @freahData="getBaseSetting" class="mt-10"></BaseSetting>
        <ConnectMeal ref="connectMeal" v-show="activeIndex === 1" :defaultValue="data" @freahData="getBaseSetting" class="mt-10"></ConnectMeal>
    </div>
</template>

<script>
import BaseSetting from './baseSetting.vue';
import ConnectMeal from './connectMeal.vue';
import { get_milk_tea_setting_status } from '@/api/modules/bubble';
import { mapState } from 'vuex';
export default {
    name: 'MilkTeaSetting',
    components: {
        BaseSetting,
        ConnectMeal
    },
    data() {
        return {
            data: {},
            tabArr: [{ text: this.$t('baseConfigure') }, { text: this.$t('relatedItems') }],
            activeIndex: 0,
            loading: false
        };
    },
    beforeRouteLeave(to, from, next) {
        if (this.$refs.connectMeal.mealList.filter((tar) => tar.drinkRecipeNumber).length == this.$refs.connectMeal.mealList.length) {
            next();
        } else {
            this.$confirm(this.$t('levelTip'), this.$t('confirmRemind'), {
                confirmButtonText: this.$t('confirmBtn'),
                cancelButtonText: this.$t('cancel')
            })
                .then(() => {
                    next();
                })
                .catch(() => {});
        }
    },
    created() {
        this.getBaseSetting();
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        disabledArray() {
            return this.data.isOpen == 0 ? [1] : [];
        }
    },
    methods: {
        getBaseSetting() {
            this.loading = true;
            const data = {
                merchantId: this.merchantDetail.merchantId
            };
            get_milk_tea_setting_status(data)
                .then((res) => {
                    this.data = res;
                })
                .catch(() => {})
                .finally(() => {
                    this.loading = false;
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}

.mt-10 {
    margin-top: 5px;
}
</style>
