<template>
    <section>
        <div class="box">
            <div class="menu" v-for="(item, index) in menuList" :key="index">
                <div class="title">{{ $t(`${item.label}`) }}</div>
                <div class="marketing-card-box">
                    <div class="marketing-card" v-for="(card, index) in item.list" :key="index" @click="clickItemFun(card)">
                        <img class="icon" :src="card.icon" alt="" />
                        <div>
                            <div style="font-size: 16px">{{ $t(`${card.label}`) }}</div>
                            <div class="tip-detail" v-show="card.tips">{{ $t(`${card.tips}`) }}</div>
                        </div>
                        <div v-if="card.launchDate || !card.path" class="coming-soon">{{ $t('comingSoon') }}</div>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import { getMarketing } from './option';
export default {
    components: {},
    data() {
        return {};
    },
    computed: {
        menuList() {
            return getMarketing();
        }
    },
    mounted() {},
    methods: {
        clickItemFun(item) {
            //可跳转
            if (item.path) {
                this.$router.push({
                    path: item.path
                });
                return;
            }
            //有即将上线日期
            if (item.launchDate !== undefined) {
                const title = this.$t('comingSoonTips1') + (item.launchDate ? this.langReplace(this.$t('comingSoonTips2'), item.launchDate) : '');
                this.$message.show({
                    title: title,
                    icon: 'none'
                });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.box {
    padding: 20px 30px;
    background-color: #fff;
}
.title {
    font-weight: bold;
    font-size: 24px;
}
.menu {
    margin-bottom: 50px;

    .marketing-card-box {
        display: flex;
        flex-wrap: wrap;
        gap: 20px;
        .marketing-card {
            position: relative;
            padding: 20px;
            width: 290px;
            height: 95px;
            display: flex;
            align-items: center;
            color: #000000;
            border: 1px solid #e6e6e6;
            cursor: pointer;
            .icon {
                margin-right: 10px;
                width: 48px;
                height: 48px;
            }
            .tip-detail {
                font-size: 12px;
                color: #666;
            }
            .coming-soon {
                position: absolute;
                top: 0;
                right: 0;
                padding: 3px 6px;
                font-size: 12px;
                color: #666666;
                background-color: #e6e6e6;
            }
        }
    }

    .title {
        margin-bottom: 20px;
        font-weight: bold;
        font-size: 20px;
        color: #333;
    }

    .remark {
        color: #999999;
        font-weight: 400;
        font-size: 16px;
    }
}
</style>
