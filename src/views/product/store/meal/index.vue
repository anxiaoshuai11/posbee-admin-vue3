<template>
    <div class="meal">
        <div v-show="showTable" class="meal-empty-area">
            <div class="content-box">
                <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path opacity="0.6" d="M25 44H75L89 58H11L25 44Z" fill="#8C929A" />
                    <path d="M24 21C24 18.7909 25.7909 17 28 17H74C76.2091 17 78 18.7909 78 21V64C78 66.2091 76.2091 68 74 68H28C25.7909 68 24 66.2091 24 64V21Z" fill="white" />
                    <path
                        opacity="0.6"
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M30 28C30 26.8954 30.8954 26 32 26H70C71.1046 26 72 26.8954 72 28V40C72 41.1046 71.1046 42 70 42H32C30.8954 42 30 41.1046 30 40V28ZM30 47.5C30 46.6716 30.6716 46 31.5 46H70.5C71.3284 46 72 46.6716 72 47.5C72 48.3284 71.3284 49 70.5 49H31.5C30.6716 49 30 48.3284 30 47.5ZM31.5 54C30.6716 54 30 54.6716 30 55.5C30 56.3284 30.6716 57 31.5 57H50.5C51.3284 57 52 56.3284 52 55.5C52 54.6716 51.3284 54 50.5 54H31.5Z"
                        fill="#DCE1E7"
                    />
                    <path
                        d="M11 58H28.9914C29.8844 58 30.6691 58.592 30.9144 59.4506L32.0856 63.5494C32.3309 64.408 33.1156 65 34.0086 65H65.9914C66.8844 65 67.6691 64.408 67.9144 63.5494L69.0856 59.4506C69.3309 58.592 70.1156 58 71.0086 58H89V80C89 82.2091 87.2091 84 85 84H15C12.7909 84 11 82.2091 11 80V58Z"
                        fill="#DBE1EB"
                    />
                </svg>
                <div>{{ $t('mealEmpty') }}</div>
                <b-button variant="primary" class="w-100 mt-16" @click="$emit('addMeal')">
                    <feather-icon icon="PlusIcon" size="16" />
                    {{ $t('addNewMeal') }}
                </b-button>
            </div>
        </div>
        <Table v-show="!showTable"></Table>
    </div>
</template>

<script>
import Table from '@/views/product/store/meal/components/Table.vue';

import { mapState } from 'vuex';

export default {
    components: {
        Table
    },
    computed: {
        ...mapState('mealList', ['mealList', 'mealKeyword']),
        ...mapState('menuList', ['activeGroupId']),
        showTable() {
            return !this.mealList.length && !this.mealKeyword && this.activeGroupId;
        }
    },
    data() {
        return {
            inputValue: '',
            selectValue: 1
        };
    },

    created() {
        this.$store.commit('mealList/SET_DELETE_TYPE', 1);
    }
};
</script>

<style scoped lang="scss">
.meal {
    width: calc(100% - 280px);
    margin: 0 24px 0 40px;

    &-group-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }

    &-empty-area {
        width: 220px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 24px;
        .content-box {
            height: fit-content;
            text-align: center;
        }
    }
}
.custom-button:hover {
    svg {
        stroke: #6b5aff;
    }
}
</style>
