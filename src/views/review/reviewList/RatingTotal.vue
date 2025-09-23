<template>
    <div class="d-flex align-items-center flex-wrap">
        <span class="font-weight-bold mr-24">{{ $t('totalReviews') }}：{{ starTotal }}</span>
        <div class="total-wrap mr-12" :style="{ backgroundColor: item.backgroundColor }" v-for="item in starStatsList" :key="item.star">
            <div class="color-line mr-24" :style="{ backgroundColor: item.lineColor }"></div>
            <div class="mr-8">{{ item.text }}</div>
            <div :style="{ color: item.color }">{{ item.count || 0 }}</div>
            <div class="gray-line"></div>
            <div :style="{ color: item.color }">{{ item.percent || 0 }}%</div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        data: {
            type: Array,
            default: () => []
        },
        starTotal: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            //星星统计
            starStatsList: [
                {
                    star: 5,
                    backgroundColor: '#ffeeea',
                    color: '#f14d19',
                    lineColor: '#f14d19',
                    text: this.$t('star_5')
                },
                {
                    star: 4,
                    backgroundColor: '#FEF6ED',
                    color: '#FBA24C',
                    lineColor: '#FBA24C',
                    text: this.$t('star_4')
                },
                {
                    star: 3,
                    backgroundColor: '#FEFAED',
                    color: '#F9C63C',
                    lineColor: '#F9C63C',
                    text: this.$t('star_3')
                },
                {
                    star: 2,
                    backgroundColor: '#F6F6F6',
                    color: '#8A54FB',
                    lineColor: '#8B8B8B',
                    text: this.$t('star_2')
                },
                {
                    star: 1,
                    backgroundColor: '#F6F6F6',
                    color: '#8A54FB',
                    lineColor: '#8B8B8B',
                    text: this.$t('star_1')
                }
            ]
        };
    },
    watch: {
        data(newVal) {
            this.starStatsList = this.starStatsList.map((item1) => {
                let obj = newVal.find((item2) => Number(item1.star) === Number(item2.star));
                return {
                    ...item1,
                    ...obj
                };
            });
        }
    }
};
</script>

<style scoped lang="scss">
.total-wrap {
    display: flex;
    align-items: center;
    height: 28px;
    //background-color: #ffeeea;
    font-weight: bold;
    padding-right: 14px;
    .color-line {
        width: 4px;
        height: 16px;
        //background-color: #f14d19;
        margin-right: 14px;
    }
    .gray-line {
        width: 2px;
        height: 16px;
        background-color: #e6e6e6;
        margin-left: 6px;
        margin-right: 6px;
    }
}
</style>
