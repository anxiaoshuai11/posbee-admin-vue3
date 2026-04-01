<template>
    <div class="container">
        <div class="title-container" :style="{ top: offsetTop }">
            <div class="title">{{ groupingData.name }}</div>
            <div v-if="groupingData.description" class="title-description">
                {{ groupingData.description }}
            </div>
        </div>
        <div class="meal-list-container">
            <Meal v-for="meal in groupingData.onlineMealVOList" :key="meal.name" :MealInfo="meal" @click="$emit('click', meal)"></Meal>
        </div>
    </div>
</template>
<script>
import Meal from '@/pos/order/components/Meal.vue';

export default {
    name: 'MealGrouping',
    components: { Meal },
    props: {
        groupingData: {
            type: Object,
            default: () => {}
        },
        offsetTop: {
            type: String,
            default: '180px'
        }
    }
};
</script>
<style scoped lang="scss">
$color: #333333;
.container {
    position: relative;
    width: inherit;
    .title-container {
        position: sticky;
        top: 180px;
        left: 0;
        z-index: 99;
        padding: 0 17px;
        background-color: #ffffff;
    }
    .title {
        top: 0;
        padding: 11px 0;
        font-size: 16px;
        font-weight: bold;
        color: $color;
        @include text-ellipsis;
    }
    .title-description {
        font-size: 11px;
        color: $color;
        padding: 4px 0;
    }
    .meal-list-container {
        padding: 0 16px;
    }
}
</style>
